import Link from 'next/link';
import { EmptyCartArt } from '@/components/Art';

export default function NotFound() {
  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: 'var(--sky)', padding: 20 }}>
      <div className="card center" style={{ padding: 40, maxWidth: 520 }}>
        <EmptyCartArt size={180} />
        <h1 className="title-pop" style={{ fontSize: '4rem' }}>Oups ! 404</h1>
        <p style={{ fontWeight: 800 }}>Cette page s’est perdue quelque part en ville…</p>
        <Link href="/" className="btn btn-orange btn-lg mt-2">Retour au magasin</Link>
      </div>
    </div>
  );
}
