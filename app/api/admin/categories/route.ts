import { db } from '@/lib/db';
import { handle, ok } from '@/lib/api';
import { requireAdmin } from '@/lib/auth';
import { parseCategory } from '@/lib/validate';
import { revalidatePath } from 'next/cache';

export async function GET() {
  return handle(async () => {
    await requireAdmin();
    return ok(await db().listCategories());
  });
}

export async function POST(req: Request) {
  return handle(async () => {
    await requireAdmin();
    const c = await db().createCategory(parseCategory(await req.json()));
    revalidatePath('/', 'layout');
    return ok(c, 201);
  });
}
