// Utilisable dans le middleware (Edge) ET côté serveur : pas d'import Node.
import { SignJWT, jwtVerify } from 'jose';

export const SESSION_COOKIE = 'sm_admin';
const MAX_AGE = 60 * 60 * 24 * 7; // 7 jours

function key() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('SESSION_SECRET manquant ou trop court (32 caractères minimum).');
    }
    return new TextEncoder().encode('dev-only-secret-change-me-dev-only-secret-change-me');
  }
  return new TextEncoder().encode(s);
}

export async function createSessionToken(email: string) {
  return new SignJWT({ role: 'admin', email })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(key());
}

export async function verifySessionToken(token: string | undefined) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key(), { algorithms: ['HS256'] });
    if (payload.role !== 'admin') return null;
    return payload as { role: 'admin'; email: string };
  } catch {
    return null;
  }
}

export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
  maxAge: MAX_AGE,
};
