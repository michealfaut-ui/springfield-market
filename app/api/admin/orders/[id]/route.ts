import { db, ShopError } from '@/lib/db';
import { handle, ok } from '@/lib/api';
import { requireAdmin } from '@/lib/auth';
import { ORDER_STATUSES, type OrderStatus } from '@/lib/types';
import { revalidatePath } from 'next/cache';

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_: Request, ctx: Ctx) {
  return handle(async () => {
    await requireAdmin();
    const o = await db().getOrder((await ctx.params).id);
    if (!o) throw new ShopError('Commande introuvable', 404);
    return ok(o);
  });
}

export async function PATCH(req: Request, ctx: Ctx) {
  return handle(async () => {
    await requireAdmin();
    const { status } = await req.json();
    if (!ORDER_STATUSES.includes(status)) throw new ShopError('Statut invalide');
    const o = await db().updateOrderStatus((await ctx.params).id, status as OrderStatus);
    revalidatePath('/', 'layout');
    return ok(o);
  });
}

export async function DELETE(_: Request, ctx: Ctx) {
  return handle(async () => {
    await requireAdmin();
    await db().deleteOrder((await ctx.params).id);
    return ok({ ok: true });
  });
}
