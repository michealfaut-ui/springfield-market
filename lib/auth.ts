import 'server-only';
import { cookies } from 'next/headers';
import { timingSafeEqual, createHash } from 'crypto';
import { SESSION_COOKIE, verifySessionToken } from './session';
import { ShopError } from './db';

function safeEqual(a: string, b: string) {
  const ha = createHash('sha256').update(a).digest();
  const hb = createHash('sha256').update(b).digest();
  return timingSafeEqual(ha, hb);
}

export function adminConfigured() {
  return Boolean(process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD);
}

export function checkCredentials(email: string, password: string) {
  let adminEmail = process.env.ADMIN_EMAIL;
  let adminPass = process.env.ADMIN_PASSWORD;
  if (!adminEmail || !adminPass) {
    if (process.env.NODE_ENV === 'production') return false;
    // Identifiants de démonstration en développement uniquement
    adminEmail = 'admin@springfield.local';
    adminPass = 'donut123';
  }
  const okEmail = safeEqual(email.trim().toLowerCase(), adminEmail.trim().toLowerCase());
  const okPass = safeEqual(password, adminPass);
  return okEmail && okPass;
}

export async function getAdmin() {
  const store = await cookies();
  return verifySessionToken(store.get(SESSION_COOKIE)?.value);
}

/** À appeler au début de chaque route /api/admin (défense en profondeur). */
export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) throw new ShopError('Accès réservé à l’administrateur.', 401);
  return admin;
}
