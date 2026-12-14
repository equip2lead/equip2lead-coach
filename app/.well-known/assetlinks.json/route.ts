import { NextResponse } from 'next/server';

// Digital Asset Links: proves the Google Play app (a Trusted Web Activity) belongs to equip2lead.app,
// so it opens full-screen without a browser bar.
// Set ANDROID_CERT_SHA256 in Vercel to the "App signing key certificate" SHA-256 from Play Console
// (Setup → App signing). Several fingerprints can be separated by commas (e.g. upload key + app signing key).
export const dynamic = 'force-dynamic';

const PACKAGE = process.env.ANDROID_PACKAGE || 'app.equip2lead.leadin21';

export function GET() {
  const prints = (process.env.ANDROID_CERT_SHA256 || '')
    .split(',')
    .map((s) => s.trim().toUpperCase())
    .filter(Boolean);
  const body = prints.length
    ? [
        {
          relation: ['delegate_permission/common.handle_all_urls'],
          target: { namespace: 'android_app', package_name: PACKAGE, sha256_cert_fingerprints: prints },
        },
      ]
    : [];
  return NextResponse.json(body, { headers: { 'cache-control': 'public, max-age=3600' } });
}
