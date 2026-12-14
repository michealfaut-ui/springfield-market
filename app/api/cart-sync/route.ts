import { db } from '@/lib/db';
import { handle, ok } from '@/lib/api';

// Rafraîchit prix et stocks du panier (infos publiques uniquement).
export async function POST(req: Request) {
  return handle(async () => {
    const { ids } = await req.json().catch(() => ({ ids: [] }));
    const want = new Set<string>((Array.isArray(ids) ? ids : []).slice(0, 50).map(String));
    const products = await db().listProducts({ activeOnly: true });
    return ok(products.filter((p) => want.has(p.id)).map((p) => ({
      id: p.id, name: p.name, price: p.price, stock: p.stock, slug: p.slug, image: p.images[0] ?? null,
    })));
  });
}
