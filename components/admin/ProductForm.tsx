'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import type { Category, Product } from '@/lib/types';
import { slugify } from '@/lib/format';
import { Icon } from '../Icon';
import { api } from './api';

/**
 * Prépare une photo avant l'envoi :
 * - les photos d'iPhone (HEIC) et les très grosses photos sont converties
 *   en JPEG de 1600 px maximum (lisible partout, rapide à charger) ;
 * - un JPG / PNG / WEBP déjà léger est envoyé tel quel.
 */
async function prepare(file: File): Promise<File> {
  const light = /^image\/(jpeg|png|webp)$/.test(file.type) && file.size < 1_500_000;
  if (light) return file;
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob: Blob | null = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', 0.85));
    if (!blob) throw new Error('conversion');
    return new File([blob], (file.name.replace(/\.\w+$/, '') || 'photo') + '.jpg', { type: 'image/jpeg' });
  } catch {
    if (/^image\/(jpeg|png|webp|gif|avif)$/.test(file.type)) return file;
    throw new Error(`Impossible de lire la photo « ${file.name} ». Essayez une capture d’écran ou une photo JPG.`);
  }
}

export function ProductForm({ product, categories, currency }: { product?: Product; categories: Category[]; currency: string }) {
  const router = useRouter();
  const editing = Boolean(product);
  const [f, setF] = useState({
    name: product?.name ?? '',
    slug: product?.slug ?? '',
    description: product?.description ?? '',
    price: product ? String(product.price) : '',
    compare_price: product?.compare_price != null ? String(product.compare_price) : '',
    stock: product ? String(product.stock) : '10',
    category_id: product?.category_id ?? '',
    is_active: product?.is_active ?? true,
    is_featured: product?.is_featured ?? false,
  });
  const [images, setImages] = useState<string[]>(product?.images ?? []);
  const [slugTouched, setSlugTouched] = useState(editing);
  const [uploading, setUploading] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [drag, setDrag] = useState(false);
  const [askDelete, setAskDelete] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const v = e.target.type === 'checkbox' ? (e.target as HTMLInputElement).checked : e.target.value;
    setF((prev) => ({ ...prev, [k]: v, ...(k === 'name' && !slugTouched ? { slug: slugify(String(v)) } : {}) }));
  };

  async function upload(files: FileList | File[]) {
    setError('');
    const list = Array.from(files).filter((x) => x.type.startsWith('image/') || /\.(heic|heif|jpe?g|png|webp)$/i.test(x.name));
    if (!list.length) { setError('Choisissez une photo (JPG, PNG ou photo d’iPhone).'); return; }
    setUploading((u) => u + list.length);
    for (const file of list) {
      try {
        const fd = new FormData();
        fd.append('files', await prepare(file));
        const { urls } = await api<{ urls: string[] }>('/api/admin/upload', { method: 'POST', body: fd });
        setImages((im) => [...im, ...urls].slice(0, 12));
      } catch (e) {
        setError((e as Error).message);
      } finally {
        setUploading((u) => u - 1);
      }
    }
  }

  const makeMain = (i: number) => setImages((im) => [im[i], ...im.filter((_, k) => k !== i)]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true); setError('');
    try {
      const body = { ...f, slug: f.slug || slugify(f.name), images };
      if (editing) await api(`/api/admin/products/${product!.id}`, { method: 'PUT', json: body });
      else await api('/api/admin/products', { method: 'POST', json: body });
      router.push('/admin/produits');
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally { setSaving(false); }
  }

  async function remove() {
    if (!product) return;
    try {
      await api(`/api/admin/products/${product.id}`, { method: 'DELETE' });
      router.push('/admin/produits'); router.refresh();
    } catch (e) { setError((e as Error).message); setAskDelete(false); }
  }

  return (
    <form onSubmit={save} style={{ maxWidth: 760 }}>
      <Link href="/admin/produits" className="btn-ghost" style={{ marginBottom: 10 }}><Icon name="back" size={18} /> Mes produits</Link>
      <h1 className="title-pop" style={{ marginBottom: 18 }}>{editing ? 'Modifier le produit' : 'Ajouter un produit'}</h1>
      {error && <div className="alert alert-error">😬 {error}</div>}

      {/* 1. Photos */}
      <div className="card panel">
        <h2>1. Photos <span className="muted" style={{ fontSize: '1rem', fontFamily: 'var(--font-body)' }}>({images.length}/12)</span></h2>
        <div
          className={`uploader big-upload ${drag ? 'drag' : ''}`}
          onClick={() => fileRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => { e.preventDefault(); setDrag(false); upload(e.dataTransfer.files); }}
        >
          <span className="btn btn-orange btn-lg" style={{ pointerEvents: 'none' }}>
            📷 {uploading > 0 ? `Envoi en cours (${uploading})…` : images.length ? 'Ajouter d’autres photos' : 'Ajouter des photos'}
          </span>
          <div className="muted" style={{ fontSize: '.9rem' }}>Depuis votre galerie ou l’appareil photo · la 1ʳᵉ photo est celle affichée en premier</div>
          <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => { if (e.target.files) upload(e.target.files); e.target.value = ''; }} />
        </div>
        {images.length > 0 && (
          <div className="img-grid">
            {images.map((src, i) => (
              <div className="img-tile" key={src + i}>
                <img src={src} alt="" style={/\.svg/i.test(src) ? { objectFit: 'contain', padding: 8 } : undefined} />
                {i === 0 ? <span className="badge main-tag">Principale</span> : null}
                <div className="tools">
                  {i > 0 && <button type="button" onClick={() => makeMain(i)} title="Mettre en photo principale">★</button>}
                  <button type="button" onClick={() => setImages(images.filter((_, k) => k !== i))} title="Retirer la photo"><Icon name="trash" size={14} /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 2. Infos essentielles */}
      <div className="card panel">
        <h2>2. Informations</h2>
        <div className="field">
          <label htmlFor="name">Nom du produit *</label>
          <input id="name" className="input" required value={f.name} onChange={set('name')} placeholder="Ex : Donut géant glaçage rose" />
        </div>
        <div className="grid-2" style={{ gap: 14 }}>
          <div className="field">
            <label htmlFor="price">Prix ({currency}) *</label>
            <input id="price" className="input" type="number" inputMode="decimal" step="0.01" min="0" required value={f.price} onChange={set('price')} placeholder="0,00" />
          </div>
          <div className="field">
            <label htmlFor="stock">Quantité disponible *</label>
            <input id="stock" className="input" type="number" inputMode="numeric" min="0" step="1" required value={f.stock} onChange={set('stock')} />
          </div>
        </div>
        {categories.length > 0 && (
          <div className="field">
            <label htmlFor="cat">Rayon</label>
            <select id="cat" className="select" value={f.category_id} onChange={set('category_id')}>
              <option value="">— Aucun —</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>)}
            </select>
          </div>
        )}
        <div className="field">
          <label htmlFor="desc">Description</label>
          <textarea id="desc" className="textarea" style={{ minHeight: 120 }} value={f.description} onChange={set('description')} placeholder="Quelques mots pour donner envie : taille, goût, matière…" />
        </div>
        <label className="row" style={{ gap: 10, fontWeight: 800, cursor: 'pointer' }}>
          <span className="switch"><input type="checkbox" checked={f.is_active} onChange={set('is_active')} /><span className="track" /></span>
          {f.is_active ? 'En vente dans la boutique' : 'Caché aux clients'}
        </label>
      </div>

      {/* Options avancées (facultatif) */}
      <details className="card panel adv">
        <summary>Options en plus (facultatif)</summary>
        <div className="field" style={{ marginTop: 12 }}>
          <label htmlFor="cp">Ancien prix ({currency}) <span className="hint">affiche le prix barré « promo »</span></label>
          <input id="cp" className="input" type="number" step="0.01" min="0" value={f.compare_price} onChange={set('compare_price')} />
        </div>
        <label className="row" style={{ gap: 10, fontWeight: 800, cursor: 'pointer', marginBottom: 14 }}>
          <span className="switch"><input type="checkbox" checked={f.is_featured} onChange={set('is_featured')} /><span className="track" /></span>
          Mettre en avant (affiché en premier)
        </label>
        <div className="field">
          <label htmlFor="slug">Adresse de la page</label>
          <div className="row" style={{ flexWrap: 'nowrap', gap: 6 }}>
            <span className="muted" style={{ whiteSpace: 'nowrap', fontSize: '.9rem' }}>/produit/</span>
            <input id="slug" className="input" value={f.slug} onChange={(e) => { setSlugTouched(true); setF({ ...f, slug: slugify(e.target.value) }); }} />
          </div>
        </div>
      </details>

      {editing && (
        <div className="row" style={{ justifyContent: 'space-between', margin: '6px 0 10px' }}>
          <a href={`/produit/${product!.slug}`} target="_blank" rel="noreferrer" className="btn btn-white btn-sm"><Icon name="eye" size={18} /> Voir dans la boutique</a>
          <button type="button" className="btn btn-white btn-sm" style={{ color: 'var(--red)' }} onClick={() => setAskDelete(true)}><Icon name="trash" size={18} /> Supprimer ce produit</button>
        </div>
      )}

      <div className="savebar">
        <Link href="/admin/produits" className="btn btn-white">Annuler</Link>
        <button className="btn btn-orange" disabled={saving || uploading > 0}>
          {saving ? 'Enregistrement…' : uploading > 0 ? 'Photo en cours…' : <><Icon name="check" /> Enregistrer</>}
        </button>
      </div>

      {askDelete && (
        <div className="modal-back" onClick={() => setAskDelete(false)}>
          <div className="card modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <p style={{ fontSize: '2.6rem', margin: 0 }}>🗑️</p>
            <h2 style={{ marginTop: 6 }}>Supprimer « {product!.name} » ?</h2>
            <p className="muted">Le produit disparaît de la boutique. Les anciennes commandes restent conservées.</p>
            <div className="row" style={{ justifyContent: 'center', gap: 10 }}>
              <button type="button" className="btn btn-white" onClick={() => setAskDelete(false)}>Annuler</button>
              <button type="button" className="btn btn-red" onClick={remove}>Oui, supprimer</button>
            </div>
          </div>
        </div>
      )}
    </form>
  );
}
