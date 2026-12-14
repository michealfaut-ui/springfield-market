import Link from 'next/link';
import { FooterHills, Logo } from './Art';

export function Footer({ deliveryInfo }: { deliveryInfo: string }) {
  return (
    <footer className="site-footer">
      <FooterHills />
      <div className="container footer-grid">
        <div>
          <Logo />
          <p style={{ opacity: 0.8, marginTop: 14, maxWidth: 360 }}>
            L’épicerie-bazar la plus joyeuse de la ville. Des gourmandises, des goodies et de la bonne humeur, livrés chez vous.
          </p>
        </div>
        <div>
          <h4>La boutique</h4>
          <Link href="/boutique">Tous les produits</Link>
          <Link href="/#categories">Catégories</Link>
          <Link href="/panier">Mon panier</Link>
        </div>
        <div>
          <h4>Infos</h4>
          <p style={{ opacity: 0.85, margin: 0 }}>{deliveryInfo}</p>
          <p style={{ opacity: 0.85 }}>Commande confirmée par téléphone.</p>
        </div>
      </div>
      <div className="footer-bottom">
        © {new Date().getFullYear()} SPRINGFIELD MARKET · Fait avec 💛 et beaucoup de donuts
      </div>
    </footer>
  );
}
