'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ORDER_STATUSES, STATUS_LABELS, type Order } from '@/lib/types';
import { formatDate, formatPrice } from '@/lib/format';
import { Icon } from '../Icon';

export function OrdersTable({ orders, currency }: { orders: Order[]; currency: string }) {
  const router = useRouter();
  const [status, setStatus] = useState('');
  const [q, setQ] = useState('');
  // Rafraîchissement automatique toutes les 30 s pour voir arriver les commandes
  useEffect(() => { const t = setInterval(() => router.refresh(), 30000); return () => clearInterval(t); }, [router]);

  const needle = q.toLowerCase().trim();
  const list = orders.filter((o) => (!status || o.status === status) &&
    (!needle || `${o.number} ${o.customer_name} ${o.customer_phone}`.toLowerCase().includes(needle)));

  function exportCsv() {
    const rows = [['Numéro', 'Date', 'Client', 'Téléphone', 'Adresse', 'Produits', 'Total', 'Statut', 'Précisions']];
    list.forEach((o) => rows.push([o.number, formatDate(o.created_at), o.customer_name, o.customer_phone, o.customer_address ?? '',
      o.items.map((i) => `${i.quantity}x ${i.product_name}`).join(' | '), String(o.total), STATUS_LABELS[o.status], o.notes ?? '']));
    const csv = '﻿' + rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(';')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = `commandes-springfield-market.csv`;
    a.click();
  }

  return (
    <>
      <div className="admin-top">
        <h1 className="title-pop">Commandes</h1>
        <button className="btn btn-white btn-sm" onClick={exportCsv}><Icon name="note" size={18} /> Exporter (Excel)</button>
      </div>
      <div className="row" style={{ marginBottom: 8 }}>
        <div className="search" style={{ maxWidth: 380 }}><Icon name="search" /><input placeholder="N°, nom ou téléphone…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      </div>
      <div className="filters" style={{ margin: '10px 0 16px' }}>
        <button className={`chip ${!status ? 'active' : ''}`} onClick={() => setStatus('')}>Toutes ({orders.length})</button>
        {ORDER_STATUSES.map((s) => (
          <button key={s} className={`chip ${status === s ? 'active' : ''}`} onClick={() => setStatus(s)}>
            {STATUS_LABELS[s]} ({orders.filter((o) => o.status === s).length})
          </button>
        ))}
      </div>
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>Commande</th><th>Client</th><th>Articles</th><th>Total</th><th>Statut</th></tr></thead>
          <tbody>
            {list.map((o) => (
              <tr key={o.id} className="clickable" onClick={() => router.push(`/admin/commandes/${o.id}`)}>
                <td><b>{o.number}</b><div className="muted" style={{ fontSize: '.8rem' }}>{formatDate(o.created_at)}</div></td>
                <td>{o.customer_name}<div className="muted" style={{ fontSize: '.8rem' }}>{o.customer_phone}</div></td>
                <td style={{ fontSize: '.9rem' }}>{o.items.map((i) => `${i.quantity}× ${i.product_name}`).join(', ')}</td>
                <td style={{ whiteSpace: 'nowrap' }}><b>{formatPrice(o.total, currency)}</b></td>
                <td><span className={`badge status-${o.status}`}>{STATUS_LABELS[o.status]}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!list.length && <p className="center muted">Aucune commande à afficher.</p>}
      </div>
    </>
  );
}
