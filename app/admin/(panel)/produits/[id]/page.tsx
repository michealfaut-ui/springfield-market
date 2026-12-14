import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { getShopSettings } from '@/lib/settings';
import { ProductForm } from '@/components/admin/ProductForm';

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [product, categories, shop] = await Promise.all([db().getProduct(id), db().listCategories(), getShopSettings()]);
  if (!product) notFound();
  return <ProductForm product={product} categories={categories} currency={shop.currency} />;
}
