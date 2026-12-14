import Link from 'next/link';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { getShopSettings } from '@/lib/settings';
import { formatDate, formatPrice } from '@/lib/format';
import { Icon } from '@/components/Icon';
import { OrderActions } from '@/components/admin/OrderActions';

export default async function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [o, shop] = await Promise.all([db().getOrder(id), getShopSettings()]);
  if (!o) notFound();
  const tel = o.customer_phone.replace(/[^\d+]/g, '');
  const wa = tel.replace(/^\+/, '').replace(/^00/, '');

  return (
    <>
      <div className="admin-top">
        <div>
          <Link href="/admin/commandes" className="btn-ghost" style={{ marginBottom: 10 }}><Icon name="back" size={18} /> Commandes</Link>
          <h1 className="title-pop">Commande {o.number}</h1>
          <p className="muted mt-0 mb-0">Passée le {formatDate(o.created_at)}</p>
        </div>
      </div>
      <div className="grid-2">
        <div className="card panel">
          <h2><Icon name="bag" /> Articles</h2>
          <div className="table-wrap">
            <table className="table" style={{ minWidth: 0 }}>
              <thead><tr><th>Produit</th><th>Prix unitaire</th><th>Qté</th><th style={{ textAlign: 'right' }}>Total</th></tr></thead>
              <tbody>
                {o.items.map((i, k) => (
                  <tr key={k}>
                    <td>{i.product_id ? <Link href={`/admin/produits/${i.product_id}`} style={{ textDecoration: 'underline' }}>{i.product_name}</Link> : i.product_name}</td>
                    <td>{formatPrice(i.unit_price, shop.currency)}</td>
                    <td>× {i.quantity}</td>
                    <td style={{ textAlign: 'right' }}>{formatPrice(i.line_total, shop.currency)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="total-row mt-2 mb-0"><span style={{ fontSize: '1.2rem' }}>Montant total</span><span className="price">{formatPrice(o.total, shop.currency)}</span></div>
          {o.notes && <div className="alert alert-warn mt-2 mb-0"><Icon name="note" /> <span><b>Précisions du client :</b><br />{o.notes}</span></div>}
        </div>
        <div>
          <div className="card panel" style={{ background: 'var(--sky-light)' }}>
            <h2><Icon name="users" /> Client</h2>
            <p style={{ fontSize: '1.2rem', margin: '0 0 6px' }}><b>{o.customer_name}</b></p>
            <p className="row" style={{ margin: '0 0 6px' }}><Icon name="phone" size={18} /> {o.customer_phone}</p>
            {o.customer_address && <p className="row" style={{ margin: 0, flexWrap: 'nowrap', alignItems: 'flex-start' }}><Icon name="pin" size={18} /> <span style={{ whiteSpace: 'pre-line' }}>{o.customer_address}</span></p>}
            <div className="row mt-2">
              <a href={`tel:${tel}`} className="btn btn-sm btn-green"><Icon name="phone" size={18} /> Appeler</a>
              <a href={`https://wa.me/${wa}?text=${encodeURIComponent(`Bonjour ${o.customer_name}, ici SPRINGFIELD MARKET au sujet de votre commande ${o.number} 🍩`)}`} target="_blank" rel="noreferrer" className="btn btn-sm btn-white">WhatsApp</a>
              <a href={`sms:${tel}`} className="btn btn-sm btn-white">SMS</a>
            </div>
          </div>
          <OrderActions id={o.id} status={o.status} />
        </div>
      </div>
    </>
  );
}
