import { db, ShopError } from '@/lib/db';
import { handle, ok } from '@/lib/api';
import { requireAdmin } from '@/lib/auth';
import { parseProduct } from '@/lib/validate';
import { revalidatePath } from 'next/cache';

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_: Request, ctx: Ctx) {
  return handle(async () => {
    await requireAdmin();
    const p = await db().getProduct((await ctx.params).id);
    if (!p) throw new ShopError('Produit introuvable', 404);
    return ok(p);
  });
}

export async function PUT(req: Request, ctx: Ctx) {
  return handle(async () => {
    await requireAdmin();
    const body = await req.json();
    const { id } = await ctx.params;
    // Mise à jour partielle (ex : stock seul) ou complète
    const patch = body.__partial
      ? Object.fromEntries(Object.entries(body).filter(([k]) => ['stock', 'is_active', 'is_featured'].includes(k)))
      : parseProduct(body);
    if ('stock' in patch) {
      const s = Math.floor(Number(patch.stock));
      if (!Number.isFinite(s) || s < 0) throw new ShopError('Stock invalide.');
      patch.stock = s;
    }
    const p = await db().updateProduct(id, patch);
    revalidatePath('/', 'layout');
    return ok(p);
  });
}

export async function DELETE(_: Request, ctx: Ctx) {
  return handle(async () => {
    await requireAdmin();
    await db().deleteProduct((await ctx.params).id);
    revalidatePath('/', 'layout');
    return ok({ ok: true });
  });
}
