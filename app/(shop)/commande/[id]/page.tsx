import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { db } from '@/lib/db';
import { getShopSettings } from '@/lib/settings';
import { formatDate, formatPrice } from '@/lib/format';
import { STATUS_LABELS } from '@/lib/types';
import { Confetti } from '@/components/Confetti';
import { LogoMark } from '@/components/Art';
import { TelegramOrderButton } from '@/components/TelegramFloat';

export const metadata: Metadata = { title: 'Commande confirmée', robots: { index: false } };

export default async function OrderConfirmation({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string }> }) {
  const { id } = await params;
  const { ok } = await searchParams;
  const [order, shop] = await Promise.all([db().getOrder(id), getShopSettings()]);
  if (!order) notFound();
  const first = order.customer_name.split(' ')[0];

  return (
    <div className="container" style={{ padding: '50px 20px 30px' }}>
      {ok && <Confetti />}
      <div className="card" style={{ maxWidth: 680, margin: '0 auto', padding: '34px 28px', textAlign: 'center', overflow: 'hidden' }}>
        <div style={{ display: 'grid', placeItems: 'center' }}><LogoMark size={110} className="bob" /></div>
        <span className="kicker mt-2" style={{ background: 'var(--green)', color: 'var(--ink)' }}>Commande reçue ✔</span>
        <h1 className="title-pop" style={{ fontSize: 'clamp(2.2rem, 7vw, 3.4rem)' }}>Merci {first} !</h1>
        <p style={{ fontSize: '1.15rem', fontWeight: 800 }}>
          Ta commande <span className="badge" style={{ fontSize: '1rem' }}>{order.number}</span> est bien enregistrée.
          <br />Nous t’appelons très vite au <b>{order.customer_phone}</b> pour confirmer.
        </p>
        <div style={{ textAlign: 'left', background: 'var(--cream)', border: 'var(--border-thin)', borderRadius: 16, padding: 18, margin: '22px 0' }}>
          <div className="row between" style={{ marginBottom: 10 }}>
            <strong>{formatDate(order.created_at)}</strong>
            <span className="badge badge-blue">{STATUS_LABELS[order.status]}</span>
          </div>
          {order.items.map((i, k) => (
            <div key={k} className="row between" style={{ padding: '6px 0', borderBottom: '2px dashed rgba(29,26,47,.15)', flexWrap: 'nowrap', fontWeight: 700 }}>
              <span>{i.quantity} × {i.product_name}</span><span style={{ whiteSpace: 'nowrap' }}>{formatPrice(i.line_total, shop.currency)}</span>
            </div>
          ))}
          <div className="total-row mt-2 mb-0"><span>Total</span><span className="price">{formatPrice(order.total, shop.currency)}</span></div>
        </div>
        <p className="muted">💡 Garde ce numéro de commande. Tu peux enregistrer cette page dans tes favoris pour suivre son statut.</p>
        <div className="row" style={{ justifyContent: 'center' }}>
          <Link href="/boutique" className="btn btn-orange btn-lg mt-2">Continuer mes achats</Link>
          <span className="mt-2"><TelegramOrderButton label="Une question ?" text={`Bonjour, c’est au sujet de ma commande ${order.number} 🙂`} /></span>
        </div>
      </div>
    </div>
  );
}
