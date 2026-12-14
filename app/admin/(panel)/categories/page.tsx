import { db } from '@/lib/db';
import { CategoriesManager } from '@/components/admin/CategoriesManager';

export default async function CategoriesPage() {
  const [categories, products] = await Promise.all([db().listCategories(), db().listProducts()]);
  const counts: Record<string, number> = {};
  products.forEach((p) => { if (p.category_id) counts[p.category_id] = (counts[p.category_id] ?? 0) + 1; });
  return <CategoriesManager initial={categories} counts={counts} />;
}
