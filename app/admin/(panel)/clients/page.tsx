import Link from 'next/link';
import { db } from '@/lib/db';
import { getShopSettings } from '@/lib/settings';
import { formatDate, formatPrice } from '@/lib/format';

export default async function ClientsPage() {
  const [orders, shop] = await Promise.all([db().listOrders(), getShopSettings()]);
  const map = new Map<string, { name: string; phone: string; address: string | null; count: number; spent: number; last: string; lastId: string }>();
  for (const o of orders) {
    const key = o.customer_phone.replace(/\D/g, '');
    const c = map.get(key);
    const spent = o.status === 'annulee' ? 0 : o.total;
    if (!c) map.set(key, { name: o.customer_name, phone: o.customer_phone, address: o.customer_address, count: 1, spent, last: o.created_at, lastId: o.id });
    else { c.count++; c.spent += spent; if (!c.address && o.customer_address) c.address = o.customer_address; }
  }
  const clients = [...map.values()].sort((a, b) => b.spent - a.spent);

  return (
    <>
      <div className="admin-top"><h1 className="title-pop">Clients <span className="muted" style={{ fontSize: '1.2rem', WebkitTextStroke: 0, textShadow: 'none' }}>({clients.length})</span></h1></div>
      <p className="muted">Coordonnées regroupées par numéro de téléphone, à partir des commandes reçues.</p>
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>Client</th><th>Téléphone</th><th>Adresse</th><th>Commandes</th><th>Total dépensé</th><th>Dernière commande</th></tr></thead>
          <tbody>
            {clients.map((c) => (
              <tr key={c.phone}>
                <td><b>{c.name}</b></td>
                <td><a href={`tel:${c.phone.replace(/[^\d+]/g, '')}`} style={{ textDecoration: 'underline' }}>{c.phone}</a></td>
                <td style={{ fontSize: '.88rem', maxWidth: 260 }}>{c.address ?? <span className="muted">—</span>}</td>
                <td>{c.count}</td>
                <td><b>{formatPrice(c.spent, shop.currency)}</b></td>
                <td><Link href={`/admin/commandes/${c.lastId}`} style={{ textDecoration: 'underline' }}>{formatDate(c.last)}</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!clients.length && <p className="center muted">Vos clients apparaîtront ici après leurs premières commandes.</p>}
      </div>
    </>
  );
}
