import { NextResponse, type NextRequest } from 'next/server';
import { SESSION_COOKIE, verifySessionToken } from './lib/session';

export const ACCESS_COOKIE = 'sm_access';
const ONE_YEAR = 60 * 60 * 24 * 365;

/**
 * 1) Dashboard : toute page /admin et API /api/admin exigent la session administrateur.
 * 2) Boutique privée (si SHOP_ACCESS_CODE est défini) : la boutique n'est visible
 *    qu'avec le lien secret https://votre-site/?acces=CODE. Le lien dépose un cookie
 *    sur l'appareil du client, qui peut ensuite revenir librement.
 *    Le site est aussi exclu des moteurs de recherche.
 */
export async function middleware(req: NextRequest) {
  const { pathname, searchParams } = req.nextUrl;
  const admin = await verifySessionToken(req.cookies.get(SESSION_COOKIE)?.value);

  // ----- Dashboard -----
  if (pathname.startsWith('/admin') || pathname.startsWith('/api/admin')) {
    if (pathname === '/admin/login' || pathname === '/api/admin/login' || admin) return noIndex(NextResponse.next());
    if (pathname.startsWith('/api/')) {
      return NextResponse.json({ error: 'Accès réservé à l’administrateur.' }, { status: 401 });
    }
    const url = req.nextUrl.clone();
    url.pathname = '/admin/login';
    url.search = `?next=${encodeURIComponent(pathname)}`;
    return NextResponse.redirect(url);
  }

  // ----- Boutique privée -----
  const code = process.env.SHOP_ACCESS_CODE;
  if (!code) return NextResponse.next(); // boutique publique

  if (pathname === '/prive') return noIndex(NextResponse.next());

  const given = searchParams.get('acces');
  if (given !== null) {
    const url = req.nextUrl.clone();
    url.searchParams.delete('acces');
    if (given === code) {
      const res = NextResponse.redirect(url);
      res.cookies.set(ACCESS_COOKIE, code, {
        httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: ONE_YEAR,
      });
      return noIndex(res);
    }
  }

  if (admin || req.cookies.get(ACCESS_COOKIE)?.value === code) return noIndex(NextResponse.next());

  if (pathname.startsWith('/api/')) {
    return NextResponse.json({ error: 'Boutique privée : utilisez le lien d’accès.' }, { status: 403 });
  }
  const url = req.nextUrl.clone();
  url.pathname = '/prive';
  url.search = '';
  return noIndex(NextResponse.rewrite(url, { status: 403 }));
}

function noIndex(res: NextResponse) {
  if (process.env.SHOP_ACCESS_CODE) res.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
  return res;
}

export const config = {
  // Tout sauf les fichiers techniques et les illustrations
  matcher: ['/((?!_next/static|_next/image|icon.svg|robots.txt|demo/|uploads/).*)'],
};
