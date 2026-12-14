import { db } from '@/lib/db';
import { handle, ok } from '@/lib/api';
import { requireAdmin } from '@/lib/auth';

export async function GET() {
  return handle(async () => {
    await requireAdmin();
    return ok(await db().listOrders());
  });
}
