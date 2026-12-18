import Link from 'next/link';
import { getCatalog } from '@/lib/catalog';
import { getShopSettings } from '@/lib/settings';
import { HeroScene } from '@/components/Art';
import { ProductCard } from '@/components/ProductCard';
import { Icon } from '@/components/Icon';

function Marquee({ items, yellow }: { items: string[]; yellow?: boolean }) {
  const row = <span>{items.map((t, i) => <span key={i}>{t} <b>★</b></span>)}</span>;
  return (
    <div className={`marquee ${yellow ? 'yellow' : ''}`} aria-hidden="true">
      <div className="marquee-track">{row}{row}</div>
    </div>
  );
}

export default async function Home() {
  const [{ products, catById }, shop] = await Promise.all([getCatalog(), getShopSettings()]);
  // Coups de cœur d'abord, puis le reste : le client voit tout de suite les produits
  const showcase = [...products].sort((a, b) => Number(b.is_featured) - Number(a.is_featured) || Number(b.stock > 0) - Number(a.stock > 0)).slice(0, 12);
  const title1 = 'SPRINGFIELD'.split('');

  return (
    <>
      {/* ===== Bannière d'accueil ===== */}
      <section className="hero">
        <HeroScene />
        <div className="hero-content">
          <span className="hero-badge">🍩 Nouveau : commande en ligne !</span>
          <h1 className="title-pop">
            <span className="row">
              {title1.map((l, i) => <span key={i} className="letter" style={{ animationDelay: `${i * 0.05}s` }}>{l}</span>)}
            </span>
            <span className="row row2">MARKET</span>
          </h1>
          <div><p className="hero-slogan">{shop.tagline}</p></div>
          <div className="hero-actions">
            <Link href="/boutique" className="btn btn-orange btn-lg">Découvrir la boutique <Icon name="arrow" /></Link>
          </div>
        </div>
      </section>

      <Marquee items={[shop.delivery_info, 'Donuts frais tous les jours', 'Commande en 1 minute', 'Les prix les plus fous de la ville', 'Service client souriant']} />

      {/* ===== Produits ===== */}
      <section className="section bg-sky">
        <div className="container">
          <div className="section-head">
            <span className="kicker" style={{ background: 'var(--red)' }}>À ne pas rater</span>
            <h2 className="title-pop">Nos produits</h2>
            <p>Touche le bouton + pour ajouter au panier.</p>
          </div>
          {showcase.length ? (
            <div className="product-grid">
              {showcase.map((p) => <ProductCard key={p.id} p={p} cat={catById.get(p.category_id ?? '')} currency={shop.currency} />)}
            </div>
          ) : <p className="center muted">Les rayons se remplissent bientôt…</p>}
          <div className="center mt-4">
            {products.length > showcase.length && <Link href="/boutique" className="btn btn-lg">Voir tous les produits ({products.length}) <Icon name="arrow" /></Link>}
          </div>
        </div>
      </section>

      {/* ===== Galerie décorative ===== */}
      <section className="section bg-dots" style={{ borderTop: 'var(--border)' }}>
        <div className="container">
          <div className="section-head">
            <span className="kicker">Bienvenue à Springfield</span>
            <h2 className="title-pop">La ville en images</h2>
          </div>
          <div className="deco-grid" aria-hidden="true">
            {['IMG_3230', 'IMG_3234', 'IMG_3233', 'IMG_3248', 'IMG_3232', 'IMG_3249', 'IMG_3231'].map((n) => (
              <div key={n} className="deco-tile"><img src={`/deco/${n}.jpeg`} alt="" loading="lazy" /></div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== Avantages ===== */}
      <section className="section bg-dots" style={{ borderTop: 'var(--border)', paddingTop: 100 }}>
        <div className="container">
          <div className="perks-grid">
            {[
              { icon: 'truck', title: 'Livraison éclair', text: 'Notre camionnette orange file à travers la ville jusqu’à ta porte.', bg: 'var(--orange)' },
              { icon: 'phone', title: 'Commande facile', text: 'Ton nom, ton téléphone, et c’est parti. On te rappelle pour confirmer.', bg: 'var(--sky)' },
              { icon: 'shield', title: 'Paiement serein', text: 'Tu paies à la réception. Zéro stress, que des sourires.', bg: 'var(--green)' },
            ].map((x) => (
              <div key={x.title} className="card perk-card">
                <div className="perk-icon" style={{ background: x.bg }}><Icon name={x.icon} size={42} stroke={2.4} /></div>
                <h3>{x.title}</h3>
                <p>{x.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
