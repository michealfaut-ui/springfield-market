'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

export type CartItem = {
  id: string; slug: string; name: string; price: number; image: string | null; stock: number; qty: number;
};

type Toast = { id: number; text: string; type?: 'error' };

type CartCtx = {
  items: CartItem[];
  count: number;
  total: number;
  currency: string;
  telegram: string;
  ready: boolean;
  drawerOpen: boolean;
  setDrawerOpen: (v: boolean) => void;
  add: (item: Omit<CartItem, 'qty'>, qty?: number) => void;
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
  clear: () => void;
  sync: (fresh: { id: string; name: string; price: number; stock: number; slug: string; image: string | null }[]) => string[];
  toast: (text: string, type?: 'error') => void;
  bump: number;
};

const Ctx = createContext<CartCtx | null>(null);
const KEY = 'sm-cart-v1';
const FUN = ['Miam ! 🍩', 'Excellent choix ! ⭐', 'Dans le panier ! 🛒', 'Ça c’est du shopping ! 🎉', 'Trop fort ! 💛'];

export function CartProvider({ children, currency, telegram = '' }: { children: React.ReactNode; currency: string; telegram?: string }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [bump, setBump] = useState(0);
  const tid = useRef(0);

  useEffect(() => {
    try { setItems(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify(items));
  }, [items, ready]);

  const toast = useCallback((text: string, type?: 'error') => {
    const id = ++tid.current;
    setToasts((t) => [...t, { id, text, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2600);
  }, []);

  const add = useCallback((item: Omit<CartItem, 'qty'>, qty = 1) => {
    let limited = false;
    setItems((prev) => {
      const ex = prev.find((i) => i.id === item.id);
      if (ex) {
        const next = Math.min(item.stock, ex.qty + qty);
        if (next === ex.qty) limited = true;
        return prev.map((i) => (i.id === item.id ? { ...i, ...item, qty: next } : i));
      }
      return [...prev, { ...item, qty: Math.min(qty, item.stock) }];
    });
    setTimeout(() => {
      if (limited) toast('Stock maximum atteint pour cet article', 'error');
      else { toast(FUN[Math.floor(Math.random() * FUN.length)]); setBump((b) => b + 1); }
    }, 0);
  }, [toast]);

  const setQty = useCallback((id: string, qty: number) => {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, qty: Math.max(1, Math.min(i.stock, qty)) } : i)));
  }, []);
  const remove = useCallback((id: string) => setItems((p) => p.filter((i) => i.id !== id)), []);
  const clear = useCallback(() => setItems([]), []);

  // Met à jour le panier avec les prix/stocks actuels du serveur ; renvoie les changements.
  const sync = useCallback((fresh: { id: string; name: string; price: number; stock: number; slug: string; image: string | null }[]) => {
    const notes: string[] = [];
    const map = new Map(fresh.map((f) => [f.id, f]));
    const next: CartItem[] = [];
    for (const i of items) {
      const f = map.get(i.id);
      if (!f || f.stock <= 0) { notes.push(`« ${i.name} » n’est plus disponible et a été retiré.`); continue; }
      if (f.price !== i.price) notes.push(`Le prix de « ${f.name} » a changé.`);
      const qty = Math.min(i.qty, f.stock);
      if (qty < i.qty) notes.push(`Quantité de « ${f.name} » ajustée au stock disponible (${f.stock}).`);
      next.push({ ...i, ...f, image: f.image ?? i.image, qty });
    }
    if (notes.length) setItems(next);
    return notes;
  }, [items]);

  const value = useMemo<CartCtx>(() => ({
    items, ready, currency, telegram, drawerOpen, setDrawerOpen, add, setQty, remove, clear, sync, toast, bump,
    count: items.reduce((s, i) => s + i.qty, 0),
    total: Math.round(items.reduce((s, i) => s + i.qty * i.price, 0) * 100) / 100,
  }), [items, ready, currency, telegram, drawerOpen, add, setQty, remove, clear, sync, toast, bump]);

  return (
    <Ctx.Provider value={value}>
      {children}
      <div className="toasts" aria-live="polite">
        {toasts.map((t) => <div key={t.id} className={`toast ${t.type ?? ''}`}>{t.text}</div>)}
      </div>
    </Ctx.Provider>
  );
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useCart hors CartProvider');
  return c;
}
