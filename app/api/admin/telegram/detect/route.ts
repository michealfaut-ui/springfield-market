import { ShopError } from '@/lib/db';
import { handle, ok, str } from '@/lib/api';
import { requireAdmin } from '@/lib/auth';
import { getTelegramSettings } from '@/lib/settings';
import { telegramCall } from '@/lib/telegram';

// Trouve automatiquement le Chat ID : l'admin envoie un message à son bot,
// puis clique sur « Détecter ».
export async function POST(req: Request) {
  return handle(async () => {
    await requireAdmin();
    const body = await req.json().catch(() => ({}));
    const token = str(body.bot_token, 100) || (await getTelegramSettings()).bot_token;
    if (!token) throw new ShopError('Saisissez d’abord le jeton du bot.');
    let bot, updates: any[];
    try {
      bot = await telegramCall(token, 'getMe');
      updates = await telegramCall(token, 'getUpdates');
    } catch (e) {
      throw new ShopError('Telegram : ' + (e as Error).message, 502);
    }
    const chats = new Map<string, string>();
    for (const u of updates) {
      const c = u.message?.chat || u.channel_post?.chat || u.my_chat_member?.chat;
      if (c) chats.set(String(c.id), c.title || [c.first_name, c.last_name].filter(Boolean).join(' ') || c.username || 'Discussion');
    }
    return ok({ bot: { username: bot.username, name: bot.first_name }, chats: [...chats].map(([id, name]) => ({ id, name })) });
  });
}
