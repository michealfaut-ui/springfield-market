import { db, ShopError } from '@/lib/db';
import { handle, ok, str } from '@/lib/api';
import { notifyNewOrder } from '@/lib/telegram';

// Anti-spam simple : 8 commandes / 10 min par adresse IP (par instance serveur)
const hits = new Map<string, number[]>();
function rateLimit(ip: string) {
  const now = Date.now();
  const arr = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  if (arr.length >= 8) throw new ShopError('Trop de commandes en peu de temps, réessayez plus tard.', 429);
  arr.push(now);
  hits.set(ip, arr);
}

export async function POST(req: Request) {
  return handle(async () => {
    rateLimit(req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local');
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') throw new ShopError('Requête invalide');
    if (str(body.website)) throw new ShopError('Requête invalide'); // piège anti-robots

    const customer_name = str(body.customer_name, 120);
    const customer_phone = str(body.customer_phone, 40);
    const customer_address = str(body.customer_address, 400) || null;
    const notes = str(body.notes, 1000) || null;

    if (customer_name.length < 2) throw new ShopError('Merci d’indiquer votre nom.');
    if (!/^[+0-9 ().-]{6,25}$/.test(customer_phone) || customer_phone.replace(/\D/g, '').length < 6) {
      throw new ShopError('Numéro de téléphone invalide.');
    }

    const raw = Array.isArray(body.items) ? body.items : [];
    const merged = new Map<string, number>();
    for (const it of raw.slice(0, 50)) {
      const id = str(it?.product_id, 64);
      const q = Math.floor(Number(it?.quantity));
      if (!id || !Number.isFinite(q) || q < 1 || q > 999) throw new ShopError('Panier invalide.');
      merged.set(id, (merged.get(id) ?? 0) + q);
    }
    if (merged.size === 0) throw new ShopError('Votre panier est vide.');

    const order = await db().createOrder({
      customer_name, customer_phone, customer_address, notes,
      items: [...merged].map(([product_id, quantity]) => ({ product_id, quantity })),
    });

    const origin = process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin;
    await notifyNewOrder(order, origin);

    return ok({ id: order.id, number: order.number }, 201);
  });
}
