'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import type { Category, Product } from '@/lib/types';
import { slugify } from '@/lib/format';
import { Icon } from '../Icon';
import { api } from './api';

/** Réduit les photos de téléphone (souvent 5-10 Mo) avant l'envoi : max 1600 px, WebP. */
async function shrink(file: File): Promise<File> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size < 400_000) return file;
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext('2d')!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob: Blob | null = await new Promise((r) => canvas.toBlob(r, 'image/webp', 0.85));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.\w+$/, '') + '.webp', { type: 'image/webp' });
  } catch {
    return file;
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
    category_id: product?.category_id ?? categories[0]?.id ?? '',
    is_active: product?.is_active ?? true,
    is_featured: product?.is_featured ?? false,
  });
  const [images, setImages] = useState<string[]>(product?.images ?? []);
  const [slugTouched, setSlugTouched] = useState(editing);
  const [uploading, setUploading] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [drag, setDrag] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const v = e.target.type === 'checkbox' ? (e.target as HTMLInputElement).checked : e.target.value;
    setF((prev) => ({ ...prev, [k]: v, ...(k === 'name' && !slugTouched ? { slug: slugify(String(v)) } : {}) }));
  };

  async function upload(files: FileList | File[]) {
    setError('');
    const list = Array.from(files).filter((x) => x.type.startsWith('image/'));
    setUploading((u) => u + list.length);
    for (const file of list) {
      try {
        const fd = new FormData();
        fd.append('files', await shrink(file));
        const { urls } = await api<{ urls: string[] }>('/api/admin/upload', { method: 'POST', body: fd });
        setImages((im) => [...im, ...urls]);
      } catch (e) {
        setError((e as Error).message);
      } finally {
        setUploading((u) => u - 1);
      }
    }
  }

  const move = (i: number, d: number) => setImages((im) => {
    const a = [...im]; const j = i + d;
    if (j < 0 || j >= a.length) return a;
    [a[i], a[j]] = [a[j], a[i]]; return a;
  });

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true); setError('');
    try {
      const body = { ...f, images };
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
    if (!product || !confirm(`Supprimer définitivement « ${product.name} » ?`)) return;
    await api(`/api/admin/products/${product.id}`, { method: 'DELETE' });
    router.push('/admin/produits'); router.refresh();
  }

  return (
    <form onSubmit={save}>
      <div className="admin-top">
        <div>
          <Link href="/admin/produits" className="btn-ghost" style={{ marginBottom: 10 }}><Icon name="back" size={18} /> Produits</Link>
          <h1 className="title-pop">{editing ? 'Modifier le produit' : 'Nouveau produit'}</h1>
        </div>
        <div className="row">
          {editing && <a href={`/produit/${product!.slug}`} target="_blank" rel="noreferrer" className="btn btn-white btn-sm"><Icon name="eye" size={18} /> Voir</a>}
          <button className="btn btn-orange" disabled={saving || uploading > 0}>{saving ? 'Enregistrement…' : <><Icon name="check" /> Enregistrer</>}</button>
        </div>
      </div>
      {error && <div className="alert alert-error">😬 {error}</div>}

      <div className="grid-2">
        <div>
          <div className="card panel">
            <h2>📝 Informations</h2>
            <div className="field">
              <label htmlFor="name">Nom du produit *</label>
              <input id="name" className="input" required value={f.name} onChange={set('name')} placeholder="Ex : Donut Géant Glaçage Rose" />
            </div>
            <div className="field">
              <label htmlFor="slug">Lien de la page</label>
              <div className="row" style={{ flexWrap: 'nowrap', gap: 6 }}>
                <span className="muted" style={{ whiteSpace: 'nowrap', fontSize: '.9rem' }}>/produit/</span>
                <input id="slug" className="input" value={f.slug} onChange={(e) => { setSlugTouched(true); setF({ ...f, slug: slugify(e.target.value) }); }} />
              </div>
            </div>
            <div className="field">
              <label htmlFor="desc">Description</label>
              <textarea id="desc" className="textarea" style={{ minHeight: 160 }} value={f.description} onChange={set('description')} placeholder="Décrivez votre produit : matière, goût, taille, conseils…" />
            </div>
          </div>

          <div className="card panel">
            <h2>📸 Photos <span className="muted" style={{ fontSize: '1rem', fontFamily: 'var(--font-body)' }}>({images.length}/12)</span></h2>
            <div
              className={`uploader ${drag ? 'drag' : ''}`}
              onClick={() => fileRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
              onDragLeave={() => setDrag(false)}
              onDrop={(e) => { e.preventDefault(); setDrag(false); upload(e.dataTransfer.files); }}
            >
              <Icon name="image" size={40} />
              <div>{uploading > 0 ? `Envoi de ${uploading} photo(s)…` : 'Cliquez ou glissez vos photos ici'}</div>
              <div className="muted" style={{ fontSize: '.85rem' }}>JPG, PNG, WEBP · plusieurs photos possibles · la 1ʳᵉ est la photo principale</div>
              <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => { if (e.target.files) upload(e.target.files); e.target.value = ''; }} />
            </div>
            {images.length > 0 && (
              <div className="img-grid">
                {images.map((src, i) => (
                  <div className="img-tile" key={src + i}>
                    <img src={src} alt="" style={/\.svg/i.test(src) ? { objectFit: 'contain', padding: 8 } : undefined} />
                    {i === 0 && <span className="badge main-tag">Principale</span>}
                    <div className="tools">
                      <button type="button" onClick={() => move(i, -1)} disabled={i === 0} title="Avant">‹</button>
                      <button type="button" onClick={() => setImages(images.filter((_, k) => k !== i))} title="Retirer"><Icon name="trash" size={14} /></button>
                      <button type="button" onClick={() => move(i, 1)} disabled={i === images.length - 1} title="Après">›</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div>
          <div className="card panel" style={{ background: 'var(--yellow-soft)' }}>
            <h2>💰 Prix & stock</h2>
            <div className="field">
              <label htmlFor="price">Prix de vente ({currency}) *</label>
              <input id="price" className="input" type="number" step="0.01" min="0" required value={f.price} onChange={set('price')} />
            </div>
            <div className="field">
              <label htmlFor="cp">Ancien prix ({currency}) <span className="hint">pour afficher une promo</span></label>
              <input id="cp" className="input" type="number" step="0.01" min="0" value={f.compare_price} onChange={set('compare_price')} />
            </div>
            <div className="field">
              <label htmlFor="stock">Quantité en stock *</label>
              <input id="stock" className="input" type="number" min="0" step="1" required value={f.stock} onChange={set('stock')} />
              <span className="hint">À 0, le produit s’affiche « Épuisé » et ne peut plus être commandé.</span>
            </div>
          </div>
          <div className="card panel">
            <h2>🗂️ Classement</h2>
            <div className="field">
              <label htmlFor="cat">Catégorie</label>
              <select id="cat" className="select" value={f.category_id} onChange={set('category_id')}>
                <option value="">— Aucune —</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>)}
              </select>
              <Link href="/admin/categories" className="hint" style={{ textDecoration: 'underline' }}>Gérer les catégories</Link>
            </div>
            <label className="switch" style={{ marginBottom: 14 }}><input type="checkbox" checked={f.is_active} onChange={set('is_active')} /><span className="track" /> Visible dans la boutique</label><br />
            <label className="switch"><input type="checkbox" checked={f.is_featured} onChange={set('is_featured')} /><span className="track" /> Coup de cœur (page d’accueil)</label>
          </div>
          {editing && (
            <button type="button" className="btn btn-red btn-block" onClick={remove}><Icon name="trash" /> Supprimer ce produit</button>
          )}
        </div>
      </div>
    </form>
  );
}
