'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { Category, Product } from '@/lib/types';
import { formatPrice } from '@/lib/format';
import { Icon } from '../Icon';
import { api } from './api';

/** Liste des produits en grandes cartes : faciles à utiliser au doigt sur téléphone. */
export function ProductsTable({ initial, categories, currency }: { initial: Product[]; categories: Category[]; currency: string }) {
  const router = useRouter();
  const [rows, setRows] = useState(initial);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [toDelete, setToDelete] = useState<Product | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ t: string; err?: boolean } | null>(null);
  const cats = new Map(categories.map((c) => [c.id, c]));
  const flash = (t: string, err?: boolean) => { setMsg({ t, err }); setTimeout(() => setMsg(null), 3000); };

  async function patch(p: Product, change: Partial<Product>) {
    // Mise à jour immédiate à l'écran, puis enregistrement.
    setRows((r) => r.map((x) => (x.id === p.id ? { ...x, ...change } : x)));
    try {
      const updated = await api<Product>(`/api/admin/products/${p.id}`, { method: 'PUT', json: { __partial: true, ...change } });
      setRows((r) => r.map((x) => (x.id === p.id ? updated : x)));
      router.refresh();
    } catch (e) {
      setRows((r) => r.map((x) => (x.id === p.id ? p : x)));
      flash((e as Error).message, true);
    }
  }

  async function confirmDelete() {
    if (!toDelete) return;
    setBusy(true);
    try {
      await api(`/api/admin/products/${toDelete.id}`, { method: 'DELETE' });
      setRows((r) => r.filter((x) => x.id !== toDelete.id));
      flash(`« ${toDelete.name} » a été supprimé`);
      setToDelete(null);
      router.refresh();
    } catch (e) { flash((e as Error).message, true); }
    finally { setBusy(false); }
  }

  const list = rows.filter((p) => (!cat || p.category_id === cat) && (!q || p.name.toLowerCase().includes(q.toLowerCase())));

  return (
    <>
      <div className="admin-top">
        <h1 className="title-pop">Mes produits <span className="muted" style={{ fontSize: '1.2rem', WebkitTextStroke: 0, textShadow: 'none' }}>({rows.length})</span></h1>
        <Link href="/admin/produits/nouveau" className="btn btn-orange btn-lg"><Icon name="plus" /> Ajouter un produit</Link>
      </div>
      {msg && <div className={`alert ${msg.err ? 'alert-error' : 'alert-success'}`}>{msg.t}</div>}

      {rows.length > 6 && (
        <div className="row" style={{ marginBottom: 14 }}>
          <div className="search" style={{ maxWidth: 360, flex: 1 }}><Icon name="search" /><input placeholder="Rechercher un produit…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          {categories.length > 0 && (
            <select className="select" style={{ width: 'auto' }} value={cat} onChange={(e) => setCat(e.target.value)}>
              <option value="">Tous les rayons</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>)}
            </select>
          )}
        </div>
      )}

      {!rows.length && (
        <div className="card center" style={{ padding: 40 }}>
          <p style={{ fontSize: '3rem', margin: 0 }}>📦</p>
          <h2>Aucun produit pour l’instant</h2>
          <p className="muted">Ajoutez votre premier produit avec sa photo et son prix.</p>
          <Link href="/admin/produits/nouveau" className="btn btn-orange btn-lg"><Icon name="plus" /> Ajouter un produit</Link>
        </div>
      )}

      <div className="pcards">
        {list.map((p) => {
          const c = cats.get(p.category_id ?? '');
          const svg = /\.svg/i.test(p.images[0] ?? '');
          return (
            <div key={p.id} className={`card pcard ${p.is_active ? '' : 'off'}`}>
              <Link href={`/admin/produits/${p.id}`} className="ph" aria-label={`Modifier ${p.name}`}>
                {p.images[0] ? <img src={p.images[0]} alt="" className={svg ? 'contain' : ''} /> : <Icon name="image" size={32} />}
              </Link>
              <div style={{ minWidth: 0 }}>
                <h3>{p.name}</h3>
                <div className="pr">{formatPrice(p.price, currency)}</div>
                {c && <div className="muted" style={{ fontSize: '.8rem', fontWeight: 700 }}>{c.emoji} {c.name}</div>}
                <div className="stock-ctl" style={{ background: p.stock === 0 ? '#ffe1dc' : '#fff' }}>
                  <button type="button" aria-label="Retirer 1 du stock" onClick={() => p.stock > 0 && patch(p, { stock: p.stock - 1 })}>−</button>
                  <span>{p.stock === 0 ? 'Épuisé' : `${p.stock} en stock`}</span>
                  <button type="button" aria-label="Ajouter 1 au stock" onClick={() => patch(p, { stock: p.stock + 1 })}>+</button>
                </div>
                <label className="row" style={{ gap: 8, marginTop: 8, fontWeight: 800, fontSize: '.9rem', cursor: 'pointer' }}>
                  <span className="switch"><input type="checkbox" checked={p.is_active} onChange={(e) => patch(p, { is_active: e.target.checked })} /><span className="track" /></span>
                  {p.is_active ? 'En vente' : 'Caché aux clients'}
                </label>
              </div>
              <div className="actions">
                <Link href={`/admin/produits/${p.id}`} className="btn btn-blue"><Icon name="edit" /> Modifier</Link>
                <button type="button" className="btn btn-white" style={{ color: 'var(--red)' }} onClick={() => setToDelete(p)}><Icon name="trash" /> Supprimer</button>
              </div>
            </div>
          );
        })}
      </div>
      {rows.length > 0 && !list.length && <p className="center muted">Aucun produit ne correspond à votre recherche.</p>}

      {toDelete && (
        <div className="modal-back" onClick={() => !busy && setToDelete(null)}>
          <div className="card modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <p style={{ fontSize: '2.6rem', margin: 0 }}>🗑️</p>
            <h2 style={{ marginTop: 6 }}>Supprimer « {toDelete.name} » ?</h2>
            <p className="muted">Le produit disparaît de la boutique. Les anciennes commandes restent conservées.</p>
            <div className="row" style={{ justifyContent: 'center', gap: 10 }}>
              <button className="btn btn-white" onClick={() => setToDelete(null)} disabled={busy}>Annuler</button>
              <button className="btn btn-red" onClick={confirmDelete} disabled={busy}>{busy ? 'Suppression…' : 'Oui, supprimer'}</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
