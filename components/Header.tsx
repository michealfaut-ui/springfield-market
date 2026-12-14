'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Logo } from './Art';
import { Icon } from './Icon';
import { useCart } from './CartProvider';

export function Header() {
  const { count, setDrawerOpen, bump } = useCart();
  const [open, setOpen] = useState(false);
  const path = usePathname();
  useEffect(() => setOpen(false), [path]);
  const links = [
    { href: '/', label: 'Accueil' },
    { href: '/boutique', label: 'La Boutique' },
    { href: '/#categories', label: 'Catégories' },
    { href: '/panier', label: 'Mon panier' },
  ];
  return (
    <header className="site-header">
      <div className="container">
        <Link href="/" aria-label="SPRINGFIELD MARKET — accueil"><Logo /></Link>
        <nav className={`nav ${open ? 'open' : ''}`}>
          {links.map((l) => (
            <Link key={l.href} href={l.href} className={path === l.href ? 'active' : ''}>{l.label}</Link>
          ))}
        </nav>
        <div className="row" style={{ gap: 10, flexWrap: 'nowrap' }}>
          <button className="cart-btn" onClick={() => setDrawerOpen(true)} aria-label={`Ouvrir le panier (${count} articles)`}>
            <Icon name="cart" size={24} />
            <span className="cart-label">Panier</span>
            {count > 0 && <span key={bump} className="cart-count bump">{count}</span>}
          </button>
          <button className="icon-btn menu-toggle" onClick={() => setOpen((o) => !o)} aria-label="Menu">
            <Icon name={open ? 'close' : 'menu'} size={20} />
          </button>
        </div>
      </div>
    </header>
  );
}
