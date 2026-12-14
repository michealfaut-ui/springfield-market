import { db, ShopError } from '@/lib/db';
import { handle, ok } from '@/lib/api';
import { requireAdmin } from '@/lib/auth';

const ALLOWED = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];

export async function POST(req: Request) {
  return handle(async () => {
    await requireAdmin();
    const form = await req.formData();
    const files = form.getAll('files').filter((f): f is File => f instanceof File);
    if (!files.length) throw new ShopError('Aucune photo reçue.');
    const urls: string[] = [];
    for (const f of files.slice(0, 10)) {
      if (!ALLOWED.includes(f.type)) throw new ShopError(`Format non accepté : ${f.name} (JPG, PNG, WEBP, GIF).`);
      if (f.size > 8 * 1024 * 1024) throw new ShopError(`${f.name} dépasse 8 Mo.`);
      urls.push(await db().uploadImage(f));
    }
    return ok({ urls }, 201);
  });
}
