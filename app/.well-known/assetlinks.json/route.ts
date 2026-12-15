import { NextResponse } from 'next/server';

// Digital Asset Links: proves the Google Play app (a Trusted Web Activity) belongs to equip2lead.app,
// so it opens full-screen without a browser bar.
// Set ANDROID_CERT_SHA256 in Vercel to the "App signing key certificate" SHA-256 from Play Console
// (Setup → App signing). Several fingerprints can be separated by commas (e.g. upload key + app signing key).
export const dynamic = 'force-dynamic';

const PACKAGE = process.env.ANDROID_PACKAGE || 'app.equip2lead.leadin21';
// Google Play app signing key (Play Console → App integrity → App signing). Public value, safe to keep in code.
const PLAY_SIGNING_KEY = 'BF:15:3E:49:3C:C8:4F:89:2D:CF:DF:13:E6:50:D4:03:7E:8E:01:1B:C6:18:60:22:EC:C2:16:47:A8:08:D4:55';

export function GET() {
  const prints = [PLAY_SIGNING_KEY, ...(process.env.ANDROID_CERT_SHA256 || '').split(',')]
    .map((s) => s.trim().toUpperCase())
    .filter((v, i, a) => v && a.indexOf(v) === i);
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
