import type { Metadata, Viewport } from 'next';
import { Luckiest_Guy, Nunito } from 'next/font/google';
import './globals.css';

const luckiest = Luckiest_Guy({ weight: '400', subsets: ['latin'], variable: '--font-luckiest', display: 'swap' });
const nunito = Nunito({ weight: ['600', '700', '800', '900'], subsets: ['latin'], variable: '--font-nunito', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: { default: 'SPRINGFIELD MARKET — La boutique la plus fun de la ville', template: '%s · SPRINGFIELD MARKET' },
  description: 'Gourmandises, boissons, vêtements et goodies cartoon. Commandez en ligne en quelques clics !',
  openGraph: { title: 'SPRINGFIELD MARKET', description: 'La boutique la plus fun de la ville 🍩', type: 'website', locale: 'fr_FR' },
};
export const viewport: Viewport = { themeColor: '#7fd3f7', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${luckiest.variable} ${nunito.variable}`}>
      <body>{children}</body>
    </html>
  );
}
