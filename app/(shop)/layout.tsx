import { CartProvider } from '@/components/CartProvider';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { CartDrawer } from '@/components/CartDrawer';
import { getShopSettings } from '@/lib/settings';
import { TelegramFloat } from '@/components/TelegramFloat';

const EXTRA_CSS = `
@media (max-width: 600px) {
  .product-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 22px 14px; }
  .product-card:hover { transform: none; }
  .product-media { margin: 8px 8px 0; border-radius: 12px; }
  .product-body { padding: 10px 10px 12px; gap: 6px; }
  .product-cat { font-size: 0.65rem; }
  .product-name { font-size: 1rem; }
  .product-foot { padding-top: 4px; gap: 6px; flex-wrap: wrap; }
  .price { font-size: 1.2rem; }
  .price-old { display: block; margin-left: 0; font-size: 0.8rem; }
  .add-btn { width: 40px; height: 40px; }
  .product-badges { left: 4px; top: -10px; }
  .product-badges .badge { font-size: 0.62rem; padding: 2px 7px; }
  .starburst { width: 54px; height: 54px; font-size: 0.75rem; top: -14px; right: -8px; }
}
.deco-grid { column-count: 2; column-gap: 14px; }
.deco-tile { break-inside: avoid; margin: 0 0 18px; border: var(--border); border-radius: 18px; overflow: hidden; box-shadow: var(--shadow-sm); background: var(--white); }
.deco-tile img { display: block; width: 100%; height: auto; }
@media (min-width: 761px) { .deco-grid { column-count: 3; column-gap: 24px; } .deco-tile { margin-bottom: 24px; box-shadow: var(--shadow); } }
`;

export const dynamic = 'force-dynamic';

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const shop = await getShopSettings();
  return (
    <CartProvider currency={shop.currency} telegram={shop.contact_telegram}>
      <style>{EXTRA_CSS}</style>
      <Header />
      <main>{children}</main>
      <Footer deliveryInfo={shop.delivery_info} telegram={shop.contact_telegram} />
      <TelegramFloat />
      <CartDrawer />
    </CartProvider>
  );
}
