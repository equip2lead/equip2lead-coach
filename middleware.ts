import { NextResponse, type NextRequest } from 'next/server';
import { updateSession } from '@/lib/supabase-middleware';

// equip2lead.app is the free "Lead in 21" app. On that address people only
// ever see the app (/lead) plus sign-in; coaching-site pages send them home.
const APP_HOSTS = ['equip2lead.app', 'www.equip2lead.app'];
const APP_ALLOWED = ['/lead', '/auth', '/api', '/_next', '/favicon', '/robots.txt', '/.well-known'];

export async function middleware(request: NextRequest) {
  const host = (request.headers.get('host') || '').toLowerCase().split(':')[0];

  if (APP_HOSTS.includes(host)) {
    const url = request.nextUrl.clone();
    if (host.startsWith('www.')) {
      url.host = 'equip2lead.app';
      url.port = '';
      return NextResponse.redirect(url, 308);
    }
    const path = url.pathname;
    if (path === '/') {
      url.pathname = '/lead/welcome'; // landing page
      return NextResponse.rewrite(url);
    }
    if (path === '/manifest.webmanifest' || path === '/manifest.json') {
      url.pathname = '/lead/manifest.webmanifest'; // store packagers look here first
      return NextResponse.rewrite(url);
    }
    if (path === '/start') {
      url.pathname = '/lead'; // the app itself
      return NextResponse.rewrite(url);
    }
    if (path === '/admin' || path === '/lead/leaders/admin') {
      // the app's own admin area (separate login); the coaching site keeps its /admin
      url.pathname = '/lead/admin';
      if (path !== '/admin') {
        url.search = '?tab=videos';
        return NextResponse.redirect(url);
      }
      return NextResponse.rewrite(url);
    }
    if (path === '/dashboard') {
      // where sign-in lands on the coaching site; on the app, go home instead
      url.pathname = '/';
      url.search = '';
      return NextResponse.redirect(url);
    }
    if (!APP_ALLOWED.some((p) => path === p || path.startsWith(p + '/') || path.startsWith(p + '?'))) {
      url.pathname = '/';
      url.search = '';
      return NextResponse.redirect(url);
    }
  }

  return await updateSession(request);
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|mp3)$).*)',
  ],
};
