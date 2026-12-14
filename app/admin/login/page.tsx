import type { Metadata } from 'next';
import { Suspense } from 'react';
import { LoginForm } from './LoginForm';
import { Cloud } from '@/components/Art';
import '../admin.css';

export const metadata: Metadata = { title: 'Connexion administrateur', robots: { index: false, follow: false } };

export default function LoginPage() {
  return (
    <div className="login-page">
      <Cloud width={260} className="cloud-drift" style={{ position: 'absolute', top: '10%', left: 0, animationDuration: '60s' }} />
      <Cloud width={180} className="cloud-drift" style={{ position: 'absolute', top: '65%', left: 0, animationDuration: '45s', animationDelay: '-20s' }} />
      <Suspense><LoginForm /></Suspense>
    </div>
  );
}
