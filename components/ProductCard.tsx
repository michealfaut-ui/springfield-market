import Link from 'next/link';
import type { Category, Product } from '@/lib/types';
import { formatPrice } from '@/lib/format';
import { AddButton } from './AddToCart';
import { Starburst } from './Art';

export const isSvg = (u?: string) => Boolean(u && /\.svg(\?|$)/i.test(u));

export function ProductCard({ p, cat, currency }: { p: Product; cat?: Category; currency: string }) {
  const promo = p.compare_price && p.compare_price > p.price ? Math.round((1 - p.price / p.compare_price) * 100) : 0;
  const img = p.images[0];
  const alt = p.images[1];
  return (
    <Link href={`/produit/${p.slug}`} className="product-card">
      <div className="product-badges">
        {p.is_featured && <span className="badge">★ Coup de cœur</span>}
        {p.stock > 0 && p.stock <= 5 && <span className="badge badge-orange">Plus que {p.stock} !</span>}
      </div>
      {promo > 0 && <Starburst>-{promo}%</Starburst>}
      <div className="product-media" style={{ ['--pc' as any]: cat?.color ? `${cat.color}55` : undefined }}>
        {img ? <img src={img} alt={p.name} className={isSvg(img) ? 'contain' : ''} loading="lazy" /> : null}
        {alt && <img src={alt} alt="" className={`alt-img ${isSvg(alt) ? 'contain' : ''}`} loading="lazy" />}
        {p.stock <= 0 && <div className="sold-out-veil"><span>Épuisé</span></div>}
      </div>
      <div className="product-body">
        {cat && <span className="product-cat">{cat.emoji} {cat.name}</span>}
        <h3 className="product-name">{p.name}</h3>
        <div className="product-foot">
          <div>
            <span className="price">{formatPrice(p.price, currency)}</span>
            {promo > 0 && <span className="price-old">{formatPrice(p.compare_price!, currency)}</span>}
          </div>
          <AddButton product={p} />
        </div>
      </div>
    </Link>
  );
}
