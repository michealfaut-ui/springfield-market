import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { db } from '@/lib/db';
import { getCatalog } from '@/lib/catalog';
import { getShopSettings } from '@/lib/settings';
import { formatPrice } from '@/lib/format';
import { Gallery } from '@/components/Gallery';
import { AddToCartBlock } from '@/components/AddToCart';
import { ProductCard } from '@/components/ProductCard';
import { Icon } from '@/components/Icon';
import { TelegramOrderButton } from '@/components/TelegramFloat';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await db().getProductBySlug((await params).slug);
  return p ? { title: p.name, description: p.description.slice(0, 160), openGraph: { images: p.images[0] ? [p.images[0]] : [] } } : {};
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const [p, { catById, products }, shop] = await Promise.all([db().getProductBySlug(slug), getCatalog(), getShopSettings()]);
  if (!p || !p.is_active) notFound();
  const cat = catById.get(p.category_id ?? '');
  const promo = p.compare_price && p.compare_price > p.price;
  const related = products.filter((x) => x.id !== p.id && x.category_id === p.category_id).slice(0, 4);

  return (
    <div className="container">
      <div className="pdp">
        <Gallery images={p.images.length ? p.images : ['/demo/donut.svg']} name={p.name} color={cat?.color} />
        <div>
          <Link href={cat ? `/boutique?categorie=${cat.slug}` : '/boutique'} className="btn-ghost" style={{ marginBottom: 16 }}>
            <Icon name="back" size={18} /> {cat ? `${cat.emoji} ${cat.name}` : 'La boutique'}
          </Link>
          <h1 className="title-ink">{p.name}</h1>
          <div className="row" style={{ marginBottom: 14 }}>
            <span className="price">{formatPrice(p.price, shop.currency)}</span>
            {promo && <span className="price-old" style={{ fontSize: '1.2rem' }}>{formatPrice(p.compare_price!, shop.currency)}</span>}
            {promo && <span className="badge badge-red">Promo</span>}
            {p.stock > 0 && p.stock <= 5 && <span className="badge badge-orange">Plus que {p.stock} en stock</span>}
            {p.stock > 5 && <span className="badge badge-green">En stock</span>}
          </div>
          <p className="pdp-desc">{p.description}</p>
          <div className="mt-3"><AddToCartBlock product={p} /></div>
          {shop.contact_telegram && p.stock > 0 && (
            <>
              <div className="or-sep">ou</div>
              <TelegramOrderButton block text={`Bonjour ! Je souhaite commander : ${p.name} (${formatPrice(p.price, shop.currency)}) 🙂`} />
            </>
          )}
          <div className="pdp-perks">
            <div className="perk"><Icon name="truck" size={28} />Livraison rapide</div>
            <div className="perk"><Icon name="money" size={28} />Paiement à la livraison</div>
            <div className="perk"><Icon name="phone" size={28} />Confirmation par téléphone</div>
          </div>
        </div>
      </div>
      {related.length > 0 && (
        <section style={{ paddingBottom: 40 }}>
          <h2 className="title-pop" style={{ fontSize: '2.2rem' }}>Dans le même rayon</h2>
          <div className="product-grid mt-3">
            {related.map((r) => <ProductCard key={r.id} p={r} cat={cat} currency={shop.currency} />)}
          </div>
        </section>
      )}
    </div>
  );
}
