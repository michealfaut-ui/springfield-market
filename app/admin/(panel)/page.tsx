import Link from 'next/link';
import { db } from '@/lib/db';
import { getShopSettings, getTelegramSettings } from '@/lib/settings';
import { computeStats } from '@/lib/stats';
import { formatDate, formatPrice } from '@/lib/format';
import { STATUS_LABELS, type OrderStatus } from '@/lib/types';
import { Icon } from '@/components/Icon';
import { SalesChart } from '@/components/admin/SalesChart';

export default async function Dashboard() {
  const [orders, products, shop, tg] = await Promise.all([db().listOrders(), db().listProducts(), getShopSettings(), getTelegramSettings()]);
  const s = computeStats(orders, products, 30);
  const cur = shop.currency;
  const maxTop = Math.max(1, ...s.topProducts.map((t) => t.qty));
  const hour = new Date().getHours();

  return (
    <>
      <div className="admin-top">
        <div>
          <h1 className="title-pop">{hour < 18 ? 'Bonjour patron !' : 'Bonsoir patron !'}</h1>
          <p className="muted mt-0 mb-0">Voici ce qui se passe au magasin.</p>
        </div>
      </div>

      <div className="quick-grid">
        <Link href="/admin/produits/nouveau" className="quick" style={{ background: 'var(--orange)', color: '#fff' }}><Icon name="plus" size={34} stroke={3} /><b>Ajouter un produit</b></Link>
        <Link href="/admin/commandes" className="quick" style={{ background: 'var(--yellow)' }}>
          <Icon name="bag" size={34} /><b>Commandes</b>
          {(s.byStatus.nouvelle ?? 0) > 0 && <span className="quick-badge">{s.byStatus.nouvelle} nouvelle{(s.byStatus.nouvelle ?? 0) > 1 ? 's' : ''}</span>}
        </Link>
        <Link href="/admin/produits" className="quick" style={{ background: 'var(--sky)' }}><Icon name="box" size={34} /><b>Mes produits</b></Link>
        <Link href="/admin/reglages" className="quick" style={{ background: '#2aabee', color: '#fff' }}><Icon name="telegram" size={34} /><b>Telegram</b></Link>
      </div>

      {!tg.enabled && (
        <div className="alert alert-info">
          <Icon name="telegram" /> <span>Recevez chaque commande sur votre Telegram. <Link href="/admin/reglages" style={{ textDecoration: 'underline' }}>Activer en 2 minutes →</Link></span>
        </div>
      )}

      <div className="stats-grid">
        {[
          { label: "Chiffre d'affaires total", value: formatPrice(s.revenue, cur), sub: `${formatPrice(s.periodRevenue, cur)} sur 30 jours`, icon: 'money', bg: 'var(--yellow)' },
          { label: 'Commandes', value: s.orderCount, sub: `${s.todayOrders} aujourd’hui · ${formatPrice(s.todayRevenue, cur)}`, icon: 'bag', bg: 'var(--sky)' },
          { label: 'Panier moyen', value: formatPrice(s.avgBasket, cur), sub: 'hors commandes annulées', icon: 'cart', bg: '#ffd1e6' },
          { label: 'Clients', value: s.customers, sub: `${products.length} produits au catalogue`, icon: 'users', bg: '#d9f5c9' },
        ].map((x) => (
          <div key={x.label} className="card stat" style={{ background: x.bg }}>
            <div className="label"><Icon name={x.icon} size={18} /> {x.label}</div>
            <div className="value">{x.value}</div>
            <div className="sub">{x.sub}</div>
            <Icon name={x.icon} size={90} className="ico" />
          </div>
        ))}
      </div>

      <div className="grid-2">
        <div className="card panel">
          <h2><Icon name="chart" /> Ventes des 30 derniers jours</h2>
          <SalesChart data={s.series} currency={cur} />
        </div>
        <div className="card panel">
          <h2><Icon name="star" /> Meilleures ventes</h2>
          {s.topProducts.length ? (
            <div className="bars-h">
              {s.topProducts.map((t) => (
                <div className="row-h" key={t.name}>
                  <span>{t.name}</span><span>{t.qty} vendus</span>
                  <div className="track"><div className="fill" style={{ width: `${(t.qty / maxTop) * 100}%` }} /></div>
                </div>
              ))}
            </div>
          ) : <p className="muted">Les statistiques apparaîtront après les premières commandes.</p>}
        </div>
      </div>

      <div className="grid-2">
        <div className="card panel">
          <div className="row between"><h2 className="mb-0"><Icon name="bag" /> Dernières commandes</h2><Link href="/admin/commandes" className="btn-ghost">Tout voir</Link></div>
          {orders.length ? (
            <div className="table-wrap mt-1">
              <table className="table">
                <tbody>
                  {orders.slice(0, 6).map((o) => (
                    <tr key={o.id}>
                      <td><Link href={`/admin/commandes/${o.id}`} style={{ fontWeight: 900 }}>{o.number}</Link><div className="muted" style={{ fontSize: '.8rem' }}>{formatDate(o.created_at)}</div></td>
                      <td>{o.customer_name}<div className="muted" style={{ fontSize: '.8rem' }}>{o.customer_phone}</div></td>
                      <td><span className={`badge status-${o.status}`}>{STATUS_LABELS[o.status]}</span></td>
                      <td style={{ textAlign: 'right' }}>{formatPrice(o.total, cur)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <p className="muted">Aucune commande pour l’instant. Partagez le lien de votre boutique ! 🚀</p>}
        </div>
        <div>
          <div className="card panel">
            <h2><Icon name="box" /> Stocks à surveiller</h2>
            {s.lowStock.length ? s.lowStock.map((p) => (
              <Link key={p.id} href={`/admin/produits/${p.id}`} className="row between" style={{ padding: '6px 0', borderBottom: '2px dashed rgba(29,26,47,.12)', flexWrap: 'nowrap' }}>
                <span style={{ fontWeight: 800 }}>{p.name}</span>
                <span className={`badge ${p.stock === 0 ? 'badge-red' : 'badge-orange'}`}>{p.stock === 0 ? 'Épuisé' : `${p.stock} restants`}</span>
              </Link>
            )) : <p className="muted">Tous les stocks sont au top 👍</p>}
          </div>
          <div className="card panel">
            <h2><Icon name="clock" /> Commandes par statut</h2>
            <div className="row">
              {(Object.keys(STATUS_LABELS) as OrderStatus[]).map((k) => (
                <span key={k} className={`badge status-${k}`} style={{ fontSize: '.85rem' }}>{STATUS_LABELS[k]} : {s.byStatus[k] ?? 0}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
