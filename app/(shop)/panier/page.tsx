import type { Metadata } from 'next';
import { Checkout } from './Checkout';

export const metadata: Metadata = { title: 'Mon panier' };

export default function CartPage() {
  return <Checkout />;
}
