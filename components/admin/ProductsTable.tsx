'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { Category, Product } from '@/lib/types';
import { formatPrice } from '@/lib/format';
import { Icon } from '../Icon';
import { api } from './api';

export function ProductsTable({ initial, categories, currency }: { initial: Product[]; categories: Category[]; currency: string }) {
  const router = useRouter();
  const [rows, setRows] = useState(initial);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [msg, setMsg] = useState<{ t: string; err?: boolean } | null>(null);
  const cats = new Map(categories.map((c) => [c.id, c]));
  const flash = (t: string, err?: boolean) => { setMsg({ t, err }); setTimeout(() => setMsg(null), 3000); };

  async function patch(p: Product, change: Partial<Product>) {
    try {
      const updated = await api<Product>(`/api/admin/products/${p.id}`, { method: 'PUT', json: { __partial: true, ...change } });
      setRows((r) => r.map((x) => (x.id === p.id ? updated : x)));
      flash('Enregistré ✔');
      router.refresh();
    } catch (e) { flash((e as Error).message, true); }
  }
  async function remove(p: Product) {
    if (!confirm(`Supprimer définitivement « ${p.name} » ?\n(Les anciennes commandes restent conservées.)`)) return;
    try {
      await api(`/api/admin/products/${p.id}`, { method: 'DELETE' });
      setRows((r) => r.filter((x) => x.id !== p.id));
      flash('Produit supprimé');
      router.refresh();
    } catch (e) { flash((e as Error).message, true); }
  }

  const list = rows.filter((p) => (!cat || p.category_id === cat) && (!q || p.name.toLowerCase().includes(q.toLowerCase())));

  return (
    <>
      <div className="admin-top">
        <h1 className="title-pop">Produits <span className="muted" style={{ fontSize: '1.2rem', WebkitTextStroke: 0, textShadow: 'none' }}>({rows.length})</span></h1>
        <Link href="/admin/produits/nouveau" className="btn btn-orange"><Icon name="plus" /> Ajouter un produit</Link>
      </div>
      {msg && <div className={`alert ${msg.err ? 'alert-error' : 'alert-success'}`}>{msg.t}</div>}
      <div className="row" style={{ marginBottom: 10 }}>
        <div className="search" style={{ maxWidth: 360 }}><Icon name="search" /><input placeholder="Rechercher…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <select className="select" style={{ width: 'auto' }} value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="">Toutes les catégories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>)}
        </select>
      </div>
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>Produit</th><th>Catégorie</th><th>Prix</th><th>Stock</th><th>Visible</th><th>Vedette</th><th></th></tr></thead>
          <tbody>
            {list.map((p) => {
              const c = cats.get(p.category_id ?? '');
              const svg = /\.svg/i.test(p.images[0] ?? '');
              return (
                <tr key={p.id}>
                  <td>
                    <Link href={`/admin/produits/${p.id}`} className="row" style={{ flexWrap: 'nowrap' }}>
                      {p.images[0] ? <img src={p.images[0]} alt="" className={`thumb-sm ${svg ? 'contain' : ''}`} /> : <span className="thumb-sm" style={{ display: 'grid', placeItems: 'center' }}><Icon name="image" /></span>}
                      <span><b>{p.name}</b><br /><span className="muted" style={{ fontSize: '.8rem' }}>{p.images.length} photo{p.images.length > 1 ? 's' : ''}</span></span>
                    </Link>
                  </td>
                  <td>{c ? `${c.emoji} ${c.name}` : <span className="muted">—</span>}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>{formatPrice(p.price, currency)}</td>
                  <td>
                    <input className="stock-input" type="number" min={0} defaultValue={p.stock} key={p.stock}
                      style={{ background: p.stock === 0 ? '#ffe1dc' : p.stock <= 5 ? 'var(--yellow-soft)' : '#fff' }}
                      onBlur={(e) => { const v = Number(e.target.value); if (v !== p.stock) patch(p, { stock: v }); }}
                      onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()} aria-label="Stock" />
                  </td>
                  <td><label className="switch"><input type="checkbox" checked={p.is_active} onChange={(e) => patch(p, { is_active: e.target.checked })} /><span className="track" /></label></td>
                  <td><label className="switch"><input type="checkbox" checked={p.is_featured} onChange={(e) => patch(p, { is_featured: e.target.checked })} /><span className="track" /></label></td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    <Link href={`/admin/produits/${p.id}`} className="icon-btn" title="Modifier"><Icon name="edit" size={18} /></Link>{' '}
                    <button className="icon-btn" title="Supprimer" onClick={() => remove(p)}><Icon name="trash" size={18} /></button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!list.length && <p className="center muted">Aucun produit. Cliquez sur « Ajouter un produit » pour commencer.</p>}
      </div>
    </>
  );
}
