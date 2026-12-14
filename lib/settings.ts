import 'server-only';
import { db } from './db';
import type { ShopSettings, TelegramSettings } from './types';

export const DEFAULT_SHOP: ShopSettings = {
  currency: 'EUR',
  tagline: 'Tout ce qu’il faut pour une vie bien remplie… et bien glacée !',
  delivery_info: 'Livraison rapide en ville · Paiement à la livraison',
  contact_telegram: process.env.NEXT_PUBLIC_TELEGRAM_CONTACT || '',
};

export async function getShopSettings(): Promise<ShopSettings> {
  try {
    const s = await db().getSetting<Partial<ShopSettings>>('shop');
    return { ...DEFAULT_SHOP, ...(s ?? {}) };
  } catch {
    return DEFAULT_SHOP;
  }
}

export async function getTelegramSettings(): Promise<TelegramSettings> {
  const s = (await db().getSetting<Partial<TelegramSettings>>('telegram')) ?? {};
  return {
    enabled: s.enabled ?? Boolean(process.env.TELEGRAM_BOT_TOKEN),
    bot_token: s.bot_token || process.env.TELEGRAM_BOT_TOKEN || '',
    chat_id: s.chat_id || process.env.TELEGRAM_CHAT_ID || '',
  };
}
