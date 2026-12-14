'use client';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { Logo } from '@/components/Art';
import { Icon } from '@/components/Icon';

export function LoginForm() {
  const router = useRouter();
  const next = useSearchParams().get('next') || '/admin';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    const res = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
    setLoading(false);
    if (res.ok) {
      router.replace(next.startsWith('/admin') ? next : '/admin');
      router.refresh();
    } else {
      setError((await res.json().catch(() => ({}))).error || 'Connexion impossible');
    }
  }

  return (
    <form onSubmit={submit} className="card login-card">
      <div className="center" style={{ marginBottom: 18 }}><Logo size={64} /></div>
      <h1 className="center" style={{ fontSize: '1.9rem' }}>Espace patron 🔒</h1>
      <p className="center muted mt-0">Accès réservé à l’administrateur de la boutique.</p>
      <div className="field">
        <label htmlFor="email">Email</label>
        <input id="email" type="email" className="input" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="pw">Mot de passe</label>
        <input id="pw" type="password" className="input" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      <button className="btn btn-orange btn-block btn-lg" disabled={loading}>
        {loading ? 'Connexion…' : <>Entrer <Icon name="arrow" /></>}
      </button>
      <p className="center mt-2"><a href="/" className="muted" style={{ fontWeight: 800 }}>← Retour à la boutique</a></p>
    </form>
  );
}
