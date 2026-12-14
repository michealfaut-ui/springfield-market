import { db } from '@/lib/db';
import { handle, ok } from '@/lib/api';
import { NextResponse } from 'next/server';

// Récapitulatif public d'UNE commande (identifiant aléatoire non devinable).
export async function GET(_: Request, ctx: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    const { id } = await ctx.params;
    const o = await db().getOrder(id);
    if (!o) return NextResponse.json({ error: 'Commande introuvable' }, { status: 404 });
    return ok({
      number: o.number, status: o.status, total: o.total, created_at: o.created_at,
      customer_name: o.customer_name,
      items: o.items.map((i) => ({ product_name: i.product_name, quantity: i.quantity, line_total: i.line_total })),
    });
  });
}
