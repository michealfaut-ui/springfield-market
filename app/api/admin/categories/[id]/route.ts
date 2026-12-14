import { db } from '@/lib/db';
import { handle, ok } from '@/lib/api';
import { requireAdmin } from '@/lib/auth';
import { parseCategory } from '@/lib/validate';
import { revalidatePath } from 'next/cache';

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(req: Request, ctx: Ctx) {
  return handle(async () => {
    await requireAdmin();
    const c = await db().updateCategory((await ctx.params).id, parseCategory(await req.json()));
    revalidatePath('/', 'layout');
    return ok(c);
  });
}

export async function DELETE(_: Request, ctx: Ctx) {
  return handle(async () => {
    await requireAdmin();
    await db().deleteCategory((await ctx.params).id);
    revalidatePath('/', 'layout');
    return ok({ ok: true });
  });
}
