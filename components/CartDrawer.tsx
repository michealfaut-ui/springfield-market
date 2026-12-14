'use client';
import Link from 'next/link';
import { useEffect } from 'react';
import { useCart } from './CartProvider';
import { Icon } from './Icon';
import { EmptyCartArt } from './Art';
import { formatPrice } from '@/lib/format';

export function CartLines() {
  const { items, setQty, remove, currency } = useCart();
  return (
    <>
      {items.map((i) => (
        <div className="cart-line" key={i.id}>
          <img src={i.image || '/demo/donut.svg'} alt="" />
          <div>
            <Link href={`/produit/${i.slug}`} className="name">{i.name}</Link>
            <div className="unit">{formatPrice(i.price, currency)} / unité</div>
            <div className="qty">
              <button onClick={() => setQty(i.id, i.qty - 1)} disabled={i.qty <= 1} aria-label="Diminuer">−</button>
              <span>{i.qty}</span>
              <button onClick={() => setQty(i.id, i.qty + 1)} disabled={i.qty >= i.stock} aria-label="Augmenter">+</button>
            </div>
          </div>
          <div className="right">
            <strong>{formatPrice(i.price * i.qty, currency)}</strong>
            <button className="remove" onClick={() => remove(i.id)}>Retirer</button>
          </div>
        </div>
      ))}
    </>
  );
}

export function CartDrawer() {
  const { drawerOpen, setDrawerOpen, items, total, currency, count } = useCart();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setDrawerOpen(false);
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = drawerOpen ? 'hidden' : '';
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerOpen, setDrawerOpen]);

  return (
    <>
      <div className={`drawer-backdrop ${drawerOpen ? 'open' : ''}`} onClick={() => setDrawerOpen(false)} />
      <aside className={`drawer ${drawerOpen ? 'open' : ''}`} aria-hidden={!drawerOpen} aria-label="Panier">
        <div className="drawer-head">
          <h2 className="title-pop">Mon panier</h2>
          <button className="icon-btn" onClick={() => setDrawerOpen(false)} aria-label="Fermer"><Icon name="close" size={18} /></button>
        </div>
        <div className="drawer-body">
          {items.length === 0 ? (
            <div className="empty-state">
              <EmptyCartArt />
              <h3>Ton panier est vide !</h3>
              <p className="muted">Un petit donut pour commencer ?</p>
              <Link href="/boutique" className="btn mt-2" onClick={() => setDrawerOpen(false)}>Découvrir la boutique</Link>
            </div>
          ) : <CartLines />}
        </div>
        {items.length > 0 && (
          <div className="drawer-foot">
            <div className="total-row">
              <span>Total ({count} article{count > 1 ? 's' : ''})</span>
              <span className="price">{formatPrice(total, currency)}</span>
            </div>
            <Link href="/panier" className="btn btn-orange btn-block btn-lg" onClick={() => setDrawerOpen(false)}>
              Commander <Icon name="arrow" />
            </Link>
            <button className="btn-ghost mt-1" style={{ width: '100%', justifyContent: 'center', border: 0 }} onClick={() => setDrawerOpen(false)}>
              Continuer mes achats
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
