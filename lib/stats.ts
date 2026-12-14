import type { Order, Product } from './types';

export function computeStats(orders: Order[], products: Product[], days = 30) {
  const valid = orders.filter((o) => o.status !== 'annulee');
  const now = new Date();
  const dayKey = (d: Date) => d.toISOString().slice(0, 10);
  const since = new Date(now); since.setDate(since.getDate() - (days - 1)); since.setHours(0, 0, 0, 0);

  const series: { date: string; revenue: number; orders: number }[] = [];
  for (let i = 0; i < days; i++) {
    const d = new Date(since); d.setDate(since.getDate() + i);
    series.push({ date: dayKey(d), revenue: 0, orders: 0 });
  }
  const idx = new Map(series.map((s, i) => [s.date, i]));
  for (const o of valid) {
    const i = idx.get(dayKey(new Date(o.created_at)));
    if (i !== undefined) { series[i].revenue += o.total; series[i].orders += 1; }
  }

  const top = new Map<string, { name: string; qty: number; revenue: number }>();
  for (const o of valid) for (const it of o.items) {
    const k = it.product_id ?? it.product_name;
    const t = top.get(k) ?? { name: it.product_name, qty: 0, revenue: 0 };
    t.qty += it.quantity; t.revenue += it.line_total;
    top.set(k, t);
  }

  const revenue = valid.reduce((s, o) => s + o.total, 0);
  const periodRevenue = series.reduce((s, d) => s + d.revenue, 0);
  const today = series[series.length - 1];
  const byStatus: Record<string, number> = {};
  orders.forEach((o) => { byStatus[o.status] = (byStatus[o.status] ?? 0) + 1; });
  const customers = new Set(orders.map((o) => o.customer_phone.replace(/\D/g, ''))).size;

  return {
    revenue,
    periodRevenue,
    orderCount: valid.length,
    avgBasket: valid.length ? revenue / valid.length : 0,
    todayRevenue: today?.revenue ?? 0,
    todayOrders: today?.orders ?? 0,
    customers,
    series,
    byStatus,
    topProducts: [...top.values()].sort((a, b) => b.qty - a.qty).slice(0, 6),
    lowStock: products.filter((p) => p.stock <= 5).sort((a, b) => a.stock - b.stock).slice(0, 8),
  };
}
