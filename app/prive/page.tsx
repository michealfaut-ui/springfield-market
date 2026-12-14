import type { Metadata } from 'next';
import { Cloud, Logo } from '@/components/Art';

export const metadata: Metadata = { title: 'Boutique privée', robots: { index: false, follow: false } };

export default function Private() {
  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 20, background: 'linear-gradient(180deg,#4fb8ef,var(--sky-light))', position: 'relative', overflow: 'hidden' }}>
      <Cloud width={240} className="cloud-drift" style={{ position: 'absolute', top: '12%', left: 0, animationDuration: '60s' }} />
      <div className="card center" style={{ padding: '36px 28px', maxWidth: 480, position: 'relative' }}>
        <Logo size={64} />
        <h1 className="title-pop mt-3" style={{ fontSize: '2.4rem' }}>Boutique privée 🔒</h1>
        <p style={{ fontWeight: 800 }}>SPRINGFIELD MARKET est accessible uniquement sur invitation.</p>
        <p className="muted">Demandez votre lien d’accès personnel au vendeur. Une fois ouvert, il fonctionne sur cet appareil pendant un an.</p>
      </div>
    </div>
  );
}
