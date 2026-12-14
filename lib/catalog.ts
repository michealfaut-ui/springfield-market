import 'server-only';
import { db } from './db';

export async function getCatalog() {
  const [categories, products] = await Promise.all([
    db().listCategories(),
    db().listProducts({ activeOnly: true }),
  ]);
  const catById = new Map(categories.map((c) => [c.id, c]));
  return { categories, products, catById };
}
