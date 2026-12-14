import { db } from '@/lib/db';
import { handle, ok } from '@/lib/api';
import { requireAdmin } from '@/lib/auth';
import { parseProduct } from '@/lib/validate';
import { revalidatePath } from 'next/cache';

export async function GET() {
  return handle(async () => {
    await requireAdmin();
    return ok(await db().listProducts());
  });
}

export async function POST(req: Request) {
  return handle(async () => {
    await requireAdmin();
    const p = await db().createProduct(parseProduct(await req.json()));
    revalidatePath('/', 'layout');
    return ok(p, 201);
  });
}
