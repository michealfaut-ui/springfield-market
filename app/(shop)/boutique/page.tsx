import Link from 'next/link';
import type { Metadata } from 'next';
import { getCatalog } from '@/lib/catalog';
import { getShopSettings } from '@/lib/settings';
import { ProductCard } from '@/components/ProductCard';
import { Icon } from '@/components/Icon';
import { Cloud, EmptyCartArt } from '@/components/Art';

export const metadata: Metadata = { title: 'La Boutique' };

const SORTS = { recent: 'Nouveautés', 'prix-asc': 'Prix croissant', 'prix-desc': 'Prix décroissant' } as const;

export default async function Shop({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const [{ categories, products, catById }, shop] = await Promise.all([getCatalog(), getShopSettings()]);
  const cat = categories.find((c) => c.slug === sp.categorie);
  const q = (sp.q ?? '').trim().toLowerCase();
  const sort = (sp.tri ?? 'recent') as keyof typeof SORTS;

  let list = products.filter((p) => (!cat || p.category_id === cat.id) && (!q || `${p.name} ${p.description}`.toLowerCase().includes(q)));
  if (sort === 'prix-asc') list = [...list].sort((a, b) => a.price - b.price);
  if (sort === 'prix-desc') list = [...list].sort((a, b) => b.price - a.price);
  list = [...list].sort((a, b) => Number(b.stock > 0) - Number(a.stock > 0));

  const href = (o: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    const merged = { categorie: sp.categorie, q: sp.q, tri: sp.tri, ...o };
    Object.entries(merged).forEach(([k, v]) => v && p.set(k, v));
    const s = p.toString();
    return `/boutique${s ? `?${s}` : ''}`;
  };

  return (
    <>
      <section className="shop-hero">
        <Cloud width={200} style={{ position: 'absolute', right: '4%', top: 18, opacity: 0.9 }} />
        <Cloud width={130} style={{ position: 'absolute', left: '3%', bottom: 10, opacity: 0.8 }} />
        <div className="container" style={{ position: 'relative' }}>
          <span className="kicker">{cat ? `${cat.emoji} Rayon` : 'Bienvenue au magasin'}</span>
          <h1 className="title-pop">{cat ? cat.name : 'La Boutique'}</h1>
          <p style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0 }}>{list.length} produit{list.length > 1 ? 's' : ''} qui n’attendent que toi.</p>
        </div>
      </section>
      <div className="container">
        <div className="filters">
          <form className="search" action="/boutique">
            <Icon name="search" />
            {cat && <input type="hidden" name="categorie" value={cat.slug} />}
            <input name="q" defaultValue={sp.q ?? ''} placeholder="Rechercher un donut, un t-shirt…" aria-label="Rechercher" />
            <button className="btn btn-sm" type="submit">Go !</button>
          </form>
        </div>
        <div className="filters" style={{ marginTop: -14 }}>
          <Link href={href({ categorie: undefined })} className={`chip ${!cat ? 'active' : ''}`}>🛍️ Tout</Link>
          {categories.map((c) => (
            <Link key={c.id} href={href({ categorie: c.slug })} className={`chip ${cat?.id === c.id ? 'active' : ''}`}>{c.emoji} {c.name}</Link>
          ))}
          <span style={{ flex: 1 }} />
          {Object.entries(SORTS).map(([k, label]) => (
            <Link key={k} href={href({ tri: k === 'recent' ? undefined : k })} className={`chip ${sort === k ? 'active' : ''}`} style={{ fontSize: '0.85rem' }}>{label}</Link>
          ))}
        </div>
        {list.length ? (
          <div className="product-grid" style={{ paddingBottom: 40 }}>
            {list.map((p) => <ProductCard key={p.id} p={p} cat={catById.get(p.category_id ?? '')} currency={shop.currency} />)}
          </div>
        ) : (
          <div className="empty-state card" style={{ padding: 40, marginBottom: 40 }}>
            <EmptyCartArt />
            <h3>Oups… aucun produit trouvé !</h3>
            <p className="muted">Essaie une autre recherche ou un autre rayon.</p>
            <Link href="/boutique" className="btn mt-2">Voir tout le magasin</Link>
          </div>
        )}
      </div>
    </>
  );
}
