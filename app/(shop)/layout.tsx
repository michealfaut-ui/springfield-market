import { CartProvider } from '@/components/CartProvider';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { CartDrawer } from '@/components/CartDrawer';
import { getShopSettings } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const shop = await getShopSettings();
  return (
    <CartProvider currency={shop.currency}>
      <Header />
      <main>{children}</main>
      <Footer deliveryInfo={shop.delivery_info} />
      <CartDrawer />
    </CartProvider>
  );
}
