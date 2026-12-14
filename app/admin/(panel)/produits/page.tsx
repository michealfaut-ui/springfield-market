import { db } from '@/lib/db';
import { getShopSettings } from '@/lib/settings';
import { ProductsTable } from '@/components/admin/ProductsTable';

export default async function ProductsPage() {
  const [products, categories, shop] = await Promise.all([db().listProducts(), db().listCategories(), getShopSettings()]);
  return <ProductsTable initial={products} categories={categories} currency={shop.currency} />;
}
