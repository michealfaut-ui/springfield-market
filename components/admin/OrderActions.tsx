'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ORDER_STATUSES, STATUS_LABELS, type OrderStatus } from '@/lib/types';
import { Icon } from '../Icon';
import { api } from './api';

export function OrderActions({ id, status }: { id: string; status: OrderStatus }) {
  const router = useRouter();
  const [cur, setCur] = useState(status);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  async function change(s: OrderStatus) {
    if (s === cur) return;
    if (s === 'annulee' && !confirm('Annuler cette commande ? Les articles seront remis en stock.')) return;
    setBusy(true); setMsg('');
    try {
      await api(`/api/admin/orders/${id}`, { method: 'PATCH', json: { status: s } });
      setCur(s); setMsg('Statut mis à jour ✔'); router.refresh();
    } catch (e) { setMsg((e as Error).message); } finally { setBusy(false); }
  }
  async function remove() {
    if (!confirm('Supprimer définitivement cette commande de l’historique ?\n(Astuce : « Annulée » remet le stock et garde une trace.)')) return;
    await api(`/api/admin/orders/${id}`, { method: 'DELETE' });
    router.push('/admin/commandes'); router.refresh();
  }

  return (
    <div className="card panel">
      <h2><Icon name="clock" /> Statut de la commande</h2>
      <div style={{ display: 'grid', gap: 8 }}>
        {ORDER_STATUSES.map((s) => (
          <button key={s} disabled={busy} onClick={() => change(s)} className={`badge status-${s}`}
            style={{ fontSize: '.95rem', padding: '10px 14px', justifyContent: 'space-between', cursor: 'pointer', boxShadow: s === cur ? '3px 3px 0 var(--ink)' : 'none', opacity: s === cur ? 1 : 0.6, transform: s === cur ? 'translateX(4px)' : 'none' }}>
            {STATUS_LABELS[s]} {s === cur && <Icon name="check" size={18} />}
          </button>
        ))}
      </div>
      {msg && <div className="alert alert-success mt-2 mb-0">{msg}</div>}
      <button className="btn-ghost mt-3" style={{ color: 'var(--red)', borderColor: 'var(--red)' }} onClick={remove}><Icon name="trash" size={16} /> Supprimer la commande</button>
    </div>
  );
}
