import { db, ShopError } from '@/lib/db';
import { handle, ok, str } from '@/lib/api';
import { requireAdmin } from '@/lib/auth';
import { normalizeTelegram } from '@/lib/format';
import { getShopSettings, getTelegramSettings } from '@/lib/settings';
import { revalidatePath } from 'next/cache';

const mask = (t: string) => (t ? t.slice(0, 6) + '••••••••' + t.slice(-4) : '');

export async function GET(req: Request) {
  return handle(async () => {
    await requireAdmin();
    const code = process.env.SHOP_ACCESS_CODE;
    const origin = process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin;
    const tg = await getTelegramSettings();
    return ok({
      shop: await getShopSettings(),
      // Le jeton n'est jamais renvoyé en entier au navigateur
      telegram: { enabled: tg.enabled, chat_id: tg.chat_id, has_token: Boolean(tg.bot_token), token_preview: mask(tg.bot_token) },
      mode: db().mode,
      access_link: code ? `${origin}/?acces=${encodeURIComponent(code)}` : null,
    });
  });
}

export async function PUT(req: Request) {
  return handle(async () => {
    await requireAdmin();
    const b = await req.json();
    if (b.shop) {
      const currency = str(b.shop.currency, 3).toUpperCase();
      if (!/^[A-Z]{3}$/.test(currency)) throw new ShopError('Devise invalide (ex : EUR, XOF, USD).');
      const contact = normalizeTelegram(str(b.shop.contact_telegram, 120));
      if (contact === null) throw new ShopError('Lien Telegram invalide. Exemple : @monpseudo ou t.me/monpseudo');
      await db().setSetting('shop', {
        contact_telegram: contact,
        currency,
        tagline: str(b.shop.tagline, 200),
        delivery_info: str(b.shop.delivery_info, 200),
      });
      revalidatePath('/', 'layout');
    }
    if (b.telegram) {
      const current = (await db().getSetting<any>('telegram')) ?? {};
      const token = str(b.telegram.bot_token, 100);
      if (token && !/^\d+:[A-Za-z0-9_-]{30,}$/.test(token)) throw new ShopError('Jeton Telegram invalide (format 123456:ABC…).');
      await db().setSetting('telegram', {
        enabled: Boolean(b.telegram.enabled),
        bot_token: token || current.bot_token || '',
        chat_id: str(b.telegram.chat_id, 40),
      });
    }
    return ok({ ok: true });
  });
}
