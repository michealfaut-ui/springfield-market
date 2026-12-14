import 'server-only';
import type { Order } from './types';
import { formatPrice, formatDate } from './format';
import { getShopSettings, getTelegramSettings } from './settings';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export async function telegramCall(token: string, method: string, body?: unknown) {
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: body ? 'POST' : 'GET',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
    signal: AbortSignal.timeout(8000),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json.ok) {
    throw new Error(json.description || `Telegram a répondu ${res.status}`);
  }
  return json.result;
}

export function buildOrderMessage(order: Order, currency: string, siteUrl?: string) {
  const lines = order.items
    .map((i) => `• ${esc(i.product_name)} × <b>${i.quantity}</b> — ${formatPrice(i.line_total, currency)}`)
    .join('\n');
  let msg =
    `🍩 <b>NOUVELLE COMMANDE ${esc(order.number)}</b>\n` +
    `🕒 ${esc(formatDate(order.created_at))}\n\n` +
    `👤 <b>Client :</b> ${esc(order.customer_name)}\n` +
    `📞 <b>Téléphone :</b> ${esc(order.customer_phone)}\n`;
  if (order.customer_address) msg += `📍 <b>Adresse :</b> ${esc(order.customer_address)}\n`;
  msg += `\n🛒 <b>Produits :</b>\n${lines}\n\n💰 <b>TOTAL : ${formatPrice(order.total, currency)}</b>\n`;
  if (order.notes) msg += `\n📝 <b>Précisions :</b> ${esc(order.notes)}\n`;
  if (siteUrl) msg += `\n🔗 ${esc(siteUrl)}/admin/commandes/${order.id}`;
  return msg;
}

/** Envoie la notification ; ne bloque jamais la commande en cas d’échec. */
export async function notifyNewOrder(order: Order, siteUrl?: string) {
  try {
    const tg = await getTelegramSettings();
    if (!tg.enabled || !tg.bot_token || !tg.chat_id) return { sent: false, reason: 'non configuré' };
    const { currency } = await getShopSettings();
    await telegramCall(tg.bot_token, 'sendMessage', {
      chat_id: tg.chat_id,
      text: buildOrderMessage(order, currency, siteUrl),
      parse_mode: 'HTML',
      disable_web_page_preview: true,
    });
    return { sent: true };
  } catch (e) {
    console.error('[telegram] échec notification', e);
    return { sent: false, reason: (e as Error).message };
  }
}
