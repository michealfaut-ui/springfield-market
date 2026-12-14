import { ShopError } from '@/lib/db';
import { handle, ok } from '@/lib/api';
import { requireAdmin } from '@/lib/auth';
import { getTelegramSettings } from '@/lib/settings';
import { telegramCall } from '@/lib/telegram';

export async function POST() {
  return handle(async () => {
    await requireAdmin();
    const tg = await getTelegramSettings();
    if (!tg.bot_token) throw new ShopError('Enregistrez d’abord le jeton du bot.');
    if (!tg.chat_id) throw new ShopError('Enregistrez d’abord l’identifiant de discussion (Chat ID).');
    try {
      await telegramCall(tg.bot_token, 'sendMessage', {
        chat_id: tg.chat_id,
        text: '✅ <b>SPRINGFIELD MARKET</b>\nBravo ! Les notifications de commandes sont bien connectées. 🍩',
        parse_mode: 'HTML',
      });
    } catch (e) {
      throw new ShopError('Telegram : ' + (e as Error).message, 502);
    }
    return ok({ ok: true });
  });
}
