import { db } from '@/lib/db';
import { getShopSettings } from '@/lib/settings';
import { OrdersTable } from '@/components/admin/OrdersTable';

export default async function OrdersPage() {
  const [orders, shop] = await Promise.all([db().listOrders(), getShopSettings()]);
  return <OrdersTable orders={orders} currency={shop.currency} />;
}
