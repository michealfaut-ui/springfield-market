'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { Category } from '@/lib/types';
import { Icon } from '../Icon';
import { api } from './api';

const COLORS = ['#ffd90f', '#7fd3f7', '#ff8a1f', '#ff7eb6', '#7ed957', '#b388ff', '#e8412c', '#4fc3f7'];
const EMOJIS = ['🍩', '🥤', '👕', '🏠', '🛹', '🎁', '🍔', '🍫', '📚', '💄', '⚽', '🎮', '🧸', '🍕', '☕', '🛍️'];
type Draft = { name: string; emoji: string; color: string; position: number };
const empty: Draft = { name: '', emoji: '🛍️', color: '#ffd90f', position: 0 };

function Editor({ value, onChange }: { value: Draft; onChange: (d: Draft) => void }) {
  return (
    <>
      <div className="form-row">
        <div className="field"><label>Nom</label><input className="input" value={value.name} onChange={(e) => onChange({ ...value, name: e.target.value })} required placeholder="Ex : Gourmandises" /></div>
        <div className="field"><label>Ordre d’affichage</label><input className="input" type="number" value={value.position} onChange={(e) => onChange({ ...value, position: Number(e.target.value) })} /></div>
      </div>
      <div className="field">
        <label>Icône</label>
        <div className="row" style={{ gap: 6 }}>
          {EMOJIS.map((em) => (
            <button type="button" key={em} onClick={() => onChange({ ...value, emoji: em })} className="icon-btn" style={{ background: value.emoji === em ? 'var(--yellow)' : '#fff' }}>{em}</button>
          ))}
          <input className="input" style={{ width: 70, textAlign: 'center' }} value={value.emoji} onChange={(e) => onChange({ ...value, emoji: e.target.value })} aria-label="Emoji personnalisé" />
        </div>
      </div>
      <div className="field">
        <label>Couleur</label>
        <div className="row" style={{ gap: 6 }}>
          {COLORS.map((c) => (
            <button type="button" key={c} onClick={() => onChange({ ...value, color: c })} className="icon-btn" style={{ background: c, outline: value.color === c ? '3px solid var(--ink)' : 'none', outlineOffset: 2 }} aria-label={c} />
          ))}
          <input type="color" value={value.color} onChange={(e) => onChange({ ...value, color: e.target.value })} style={{ width: 44, height: 40, border: 'var(--border-thin)', borderRadius: 10 }} />
        </div>
      </div>
    </>
  );
}

export function CategoriesManager({ initial, counts }: { initial: Category[]; counts: Record<string, number> }) {
  const router = useRouter();
  const [cats, setCats] = useState(initial);
  const [draft, setDraft] = useState<Draft>({ ...empty, position: initial.length + 1 });
  const [editing, setEditing] = useState<string | null>(null);
  const [edit, setEdit] = useState<Draft>(empty);
  const [error, setError] = useState('');

  async function create(e: React.FormEvent) {
    e.preventDefault(); setError('');
    try {
      const c = await api<Category>('/api/admin/categories', { method: 'POST', json: draft });
      setCats([...cats, c].sort((a, b) => a.position - b.position));
      setDraft({ ...empty, position: cats.length + 2 });
      router.refresh();
    } catch (err) { setError((err as Error).message); }
  }
  async function saveEdit(id: string) {
    setError('');
    try {
      const c = await api<Category>(`/api/admin/categories/${id}`, { method: 'PUT', json: edit });
      setCats(cats.map((x) => (x.id === id ? c : x)).sort((a, b) => a.position - b.position));
      setEditing(null);
      router.refresh();
    } catch (err) { setError((err as Error).message); }
  }
  async function remove(c: Category) {
    if (!confirm(`Supprimer la catégorie « ${c.name} » ?\nSes produits seront conservés, sans catégorie.`)) return;
    try {
      await api(`/api/admin/categories/${c.id}`, { method: 'DELETE' });
      setCats(cats.filter((x) => x.id !== c.id));
      router.refresh();
    } catch (err) { setError((err as Error).message); }
  }

  return (
    <>
      <div className="admin-top"><h1 className="title-pop">Catégories</h1></div>
      {error && <div className="alert alert-error">{error}</div>}
      <div className="grid-2">
        <div>
          {cats.map((c) => (
            <div key={c.id} className="card panel" style={{ padding: 16, borderLeft: `14px solid ${c.color}` }}>
              {editing === c.id ? (
                <>
                  <Editor value={edit} onChange={setEdit} />
                  <div className="row"><button className="btn btn-sm btn-green" onClick={() => saveEdit(c.id)}>Enregistrer</button><button className="btn-ghost" onClick={() => setEditing(null)}>Annuler</button></div>
                </>
              ) : (
                <div className="row between" style={{ flexWrap: 'nowrap' }}>
                  <div className="row" style={{ flexWrap: 'nowrap' }}>
                    <span className="cat-emoji" style={{ width: 56, height: 56, fontSize: '1.8rem', background: c.color }}>{c.emoji}</span>
                    <div><b style={{ fontSize: '1.15rem' }}>{c.name}</b><div className="muted" style={{ fontSize: '.85rem' }}>{counts[c.id] ?? 0} produit(s) · ordre {c.position}</div></div>
                  </div>
                  <div style={{ whiteSpace: 'nowrap' }}>
                    <button className="icon-btn" title="Modifier" onClick={() => { setEditing(c.id); setEdit({ name: c.name, emoji: c.emoji, color: c.color, position: c.position }); }}><Icon name="edit" size={18} /></button>{' '}
                    <button className="icon-btn" title="Supprimer" onClick={() => remove(c)}><Icon name="trash" size={18} /></button>
                  </div>
                </div>
              )}
            </div>
          ))}
          {!cats.length && <p className="muted">Aucune catégorie pour l’instant.</p>}
        </div>
        <form className="card panel" onSubmit={create} style={{ alignSelf: 'start', background: 'var(--yellow-soft)' }}>
          <h2><Icon name="plus" /> Nouvelle catégorie</h2>
          <Editor value={draft} onChange={setDraft} />
          <button className="btn btn-orange btn-block">Créer la catégorie</button>
        </form>
      </div>
    </>
  );
}
