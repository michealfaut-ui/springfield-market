import { db } from '@/lib/db';
import { getShopSettings } from '@/lib/settings';
import { ProductForm } from '@/components/admin/ProductForm';

export default async function NewProduct() {
  const [categories, shop] = await Promise.all([db().listCategories(), getShopSettings()]);
  return <ProductForm categories={categories} currency={shop.currency} />;
}
