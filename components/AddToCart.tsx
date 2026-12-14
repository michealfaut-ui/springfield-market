'use client';
import { useState } from 'react';
import { useCart } from './CartProvider';
import { Icon } from './Icon';
import type { Product } from '@/lib/types';

type Mini = Pick<Product, 'id' | 'slug' | 'name' | 'price' | 'stock' | 'images'>;

function toItem(p: Mini) {
  return { id: p.id, slug: p.slug, name: p.name, price: p.price, stock: p.stock, image: p.images[0] ?? null };
}

export function AddButton({ product }: { product: Mini }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  const out = product.stock <= 0;
  return (
    <button
      className={`add-btn ${added ? 'added' : ''}`}
      disabled={out}
      aria-label={out ? 'Épuisé' : `Ajouter ${product.name} au panier`}
      onClick={(e) => {
        e.preventDefault();
        add(toItem(product));
        setAdded(true);
        setTimeout(() => setAdded(false), 700);
      }}
    >
      <Icon name={added ? 'check' : 'plus'} size={24} stroke={3.2} />
    </button>
  );
}

export function AddToCartBlock({ product }: { product: Mini }) {
  const { add, setDrawerOpen } = useCart();
  const [qty, setQty] = useState(1);
  const out = product.stock <= 0;
  if (out) return <div className="alert alert-error">😢 Victime de son succès : ce produit est épuisé pour le moment.</div>;
  return (
    <div className="row" style={{ gap: 16 }}>
      <div className="qty">
        <button onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1} aria-label="Diminuer">−</button>
        <span>{qty}</span>
        <button onClick={() => setQty((q) => Math.min(product.stock, q + 1))} disabled={qty >= product.stock} aria-label="Augmenter">+</button>
      </div>
      <button className="btn btn-orange btn-lg" style={{ flex: 1, minWidth: 220 }} onClick={() => { add(toItem(product), qty); setDrawerOpen(true); }}>
        <Icon name="cart" /> Ajouter au panier
      </button>
    </div>
  );
}
