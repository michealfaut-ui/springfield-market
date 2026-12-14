'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Logo } from '../Art';
import { Icon } from '../Icon';

const NAV = [
  { href: '/admin', label: 'Tableau de bord', icon: 'chart' },
  { href: '/admin/commandes', label: 'Commandes', icon: 'bag', badge: true },
  { href: '/admin/produits', label: 'Produits', icon: 'box' },
  { href: '/admin/categories', label: 'Catégories', icon: 'folder' },
  { href: '/admin/clients', label: 'Clients', icon: 'users' },
  { href: '/admin/reglages', label: 'Réglages & Telegram', icon: 'settings' },
];

export function AdminShell({ children, newOrders, email, mode }: { children: React.ReactNode; newOrders: number; email: string; mode: string }) {
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);

  async function logout() {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.replace('/admin/login');
    router.refresh();
  }

  return (
    <div className="admin-shell">
      <div className="admin-mobilebar">
        <Link href="/admin"><Logo size={40} /></Link>
        <button className="icon-btn" onClick={() => setOpen(!open)} aria-label="Menu"><Icon name={open ? 'close' : 'menu'} size={20} /></button>
      </div>
      <aside className={`admin-side ${open ? 'open' : ''}`}>
        <Link href="/admin"><Logo /></Link>
        <span className="badge tag" style={{ background: 'var(--ink)', color: 'var(--yellow)' }}>Dashboard</span>
        <nav className="admin-nav">
          {NAV.map((n) => {
            const active = n.href === '/admin' ? path === '/admin' : path.startsWith(n.href);
            return (
              <Link key={n.href} href={n.href} className={active ? 'active' : ''}>
                <Icon name={n.icon} /> {n.label}
                {n.badge && newOrders > 0 && <span className="count">{newOrders}</span>}
              </Link>
            );
          })}
        </nav>
        <div className="spacer" />
        <nav className="admin-nav">
          <a href="/" target="_blank" rel="noreferrer"><Icon name="external" /> Voir la boutique</a>
          <button onClick={logout}><Icon name="logout" /> Déconnexion</button>
        </nav>
        <p style={{ fontSize: '.75rem', fontWeight: 700, opacity: .7, margin: '8px 6px 0', wordBreak: 'break-all' }}>Connecté : {email}</p>
      </aside>
      <main className="admin-main">
        {mode === 'local' && (
          <div className="alert alert-warn">🧪 Mode test local : les données sont stockées sur cet ordinateur. Configurez Supabase pour la mise en ligne.</div>
        )}
        {children}
      </main>
    </div>
  );
}
