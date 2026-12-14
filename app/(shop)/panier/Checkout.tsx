'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useCart } from '@/components/CartProvider';
import { CartLines } from '@/components/CartDrawer';
import { EmptyCartArt } from '@/components/Art';
import { Icon } from '@/components/Icon';
import { formatPrice } from '@/lib/format';
import { TelegramOrderButton } from '@/components/TelegramFloat';

export function Checkout() {
  const { items, total, count, currency, ready, clear, sync, telegram } = useCart();
  const router = useRouter();
  const [form, setForm] = useState({ customer_name: '', customer_phone: '', customer_address: '', notes: '', website: '' });
  const [error, setError] = useState('');
  const [notes, setNotes] = useState<string[]>([]);
  const [sending, setSending] = useState(false);
  const synced = useRef(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('sm-customer') || '{}');
      setForm((f) => ({ ...f, customer_name: saved.name || '', customer_phone: saved.phone || '', customer_address: saved.address || '' }));
    } catch {}
  }, []);

  async function refresh() {
    const res = await fetch('/api/cart-sync', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ids: items.map((i) => i.id) }) });
    if (res.ok) setNotes(sync(await res.json()));
  }
  useEffect(() => {
    if (ready && items.length && !synced.current) { synced.current = true; refresh(); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, items.length]);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSending(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, items: items.map((i) => ({ product_id: i.id, quantity: i.qty })) }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Une erreur est survenue.');
        if (res.status === 409) refresh();
        return;
      }
      localStorage.setItem('sm-customer', JSON.stringify({ name: form.customer_name, phone: form.customer_phone, address: form.customer_address }));
      clear();
      router.push(`/commande/${data.id}?ok=1`);
    } catch {
      setError('Connexion impossible. Vérifiez votre réseau et réessayez.');
    } finally {
      setSending(false);
    }
  }

  if (!ready) return <div className="container" style={{ minHeight: '50vh' }} />;

  if (!items.length) {
    return (
      <div className="container" style={{ padding: '60px 20px' }}>
        <div className="card empty-state" style={{ padding: 50, maxWidth: 620, margin: '0 auto' }}>
          <EmptyCartArt size={200} />
          <h1 className="title-pop" style={{ fontSize: '2.6rem' }}>Ton panier est vide !</h1>
          <p className="muted">Les rayons débordent de bonnes choses. Va donc jeter un œil !</p>
          <Link href="/boutique" className="btn btn-orange btn-lg mt-2">Découvrir la boutique</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="checkout">
        <div>
          <h1 className="title-pop" style={{ fontSize: 'clamp(2.2rem, 6vw, 3.4rem)' }}>Mon panier</h1>
          {notes.map((n, i) => <div key={i} className="alert alert-warn">⚠️ {n}</div>)}
          <CartLines />

          <form onSubmit={submit} className="card" style={{ padding: 26, marginTop: 30 }} id="checkout">
            <h2 style={{ fontSize: '1.8rem' }}>📋 Tes coordonnées</h2>
            <p className="muted mt-0">On t’appelle pour confirmer la commande et la livraison.</p>
            <div className="form-row">
              <div className="field">
                <label htmlFor="name">Nom complet *</label>
                <input id="name" className="input" required minLength={2} maxLength={120} autoComplete="name" value={form.customer_name} onChange={set('customer_name')} placeholder="Ex : Marge Dupont" />
              </div>
              <div className="field">
                <label htmlFor="phone">Téléphone *</label>
                <input id="phone" className="input" required type="tel" inputMode="tel" autoComplete="tel" maxLength={25} pattern="[+0-9 ().\-]{6,25}" value={form.customer_phone} onChange={set('customer_phone')} placeholder="Ex : +33 6 12 34 56 78" />
              </div>
            </div>
            <div className="field">
              <label htmlFor="address">Adresse de livraison <span className="hint">(si livraison)</span></label>
              <textarea id="address" className="textarea" style={{ minHeight: 70 }} maxLength={400} autoComplete="street-address" value={form.customer_address} onChange={set('customer_address')} placeholder="Numéro, rue, ville, repères…" />
            </div>
            <div className="field">
              <label htmlFor="notes">Précisions <span className="hint">(facultatif)</span></label>
              <textarea id="notes" className="textarea" style={{ minHeight: 70 }} maxLength={1000} value={form.notes} onChange={set('notes')} placeholder="Taille, couleur, horaire de livraison préféré…" />
            </div>
            <input type="text" name="website" value={form.website} onChange={set('website')} tabIndex={-1} autoComplete="off" style={{ position: 'absolute', left: -9999 }} aria-hidden="true" />
            {error && <div className="alert alert-error">😬 {error}</div>}
            <button className="btn btn-orange btn-lg btn-block" disabled={sending}>
              {sending ? 'Envoi en cours…' : <>Valider ma commande · {formatPrice(total, currency)}</>}
            </button>
          </form>
          {telegram && (
            <div className="card" style={{ padding: 22, marginTop: 20, background: '#e3f4fd', textAlign: 'center' }}>
              <p style={{ fontWeight: 900, marginTop: 0 }}>Vous préférez commander par message ?</p>
              <TelegramOrderButton block label="Envoyer mon panier sur Telegram" text={
                'Bonjour ! Je souhaite commander :\n' +
                items.map((i) => `• ${i.qty} × ${i.name} (${formatPrice(i.price * i.qty, currency)})`).join('\n') +
                `\nTotal : ${formatPrice(total, currency)}` +
                (form.customer_name ? `\nNom : ${form.customer_name}` : '') +
                (form.customer_phone ? `\nTéléphone : ${form.customer_phone}` : '')
              } />
            </div>
          )}
        </div>

        <aside className="checkout-summary card" style={{ padding: 24, background: 'var(--yellow)' }}>
          <h2 style={{ fontSize: '1.7rem' }}>Récapitulatif</h2>
          {items.map((i) => (
            <div key={i.id} className="row between" style={{ fontWeight: 800, padding: '6px 0', borderBottom: '2px dashed rgba(29,26,47,.25)', flexWrap: 'nowrap' }}>
              <span>{i.qty} × {i.name}</span>
              <span style={{ whiteSpace: 'nowrap' }}>{formatPrice(i.qty * i.price, currency)}</span>
            </div>
          ))}
          <div className="total-row mt-2">
            <span>Total · {count} article{count > 1 ? 's' : ''}</span>
            <span className="price">{formatPrice(total, currency)}</span>
          </div>
          <div className="alert alert-info mb-0" style={{ background: 'var(--white)' }}>
            <Icon name="money" /> <span>Paiement à la livraison. Aucune carte bancaire demandée.</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
