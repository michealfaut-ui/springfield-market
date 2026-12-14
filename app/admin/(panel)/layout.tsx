import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getAdmin } from '@/lib/auth';
import { db } from '@/lib/db';
import { AdminShell } from '@/components/admin/AdminShell';
import '../admin.css';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Dashboard', robots: { index: false, follow: false } };

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await getAdmin();
  if (!admin) redirect('/admin/login'); // double sécurité (en plus du middleware)
  const orders = await db().listOrders();
  const fresh = orders.filter((o) => o.status === 'nouvelle').length;
  return <AdminShell newOrders={fresh} email={admin.email} mode={db().mode}>{children}</AdminShell>;
}
