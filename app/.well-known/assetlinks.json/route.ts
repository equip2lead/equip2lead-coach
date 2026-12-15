import { NextResponse } from 'next/server';

// Digital Asset Links: proves the Google Play app (a Trusted Web Activity) belongs to equip2lead.app,
// so it opens full-screen without a browser bar.
// Set ANDROID_CERT_SHA256 in Vercel to the "App signing key certificate" SHA-256 from Play Console
// (Setup → App signing). Several fingerprints can be separated by commas (e.g. upload key + app signing key).
export const dynamic = 'force-dynamic';

const PACKAGE = process.env.ANDROID_PACKAGE || 'app.equip2lead.leadin21';
// Google Play app signing key (Play Console → App integrity → App signing). Public value, safe to keep in code.
const PLAY_SIGNING_KEY = 'BF:15:3E:49:3C:C8:4F:89:2D:CF:DF:13:E6:50:D4:03:7E:8E:01:1B:C6:18:60:22:EC:C2:16:47:A8:08:D4:55';
// Upload key (PWABuilder signing key) — lets a sideloaded .apk/.aab also open full screen.
const UPLOAD_KEY = '9C:83:DE:B4:B1:FC:C0:A2:F8:D4:2C:03:A2:BA:46:0F:4C:5B:0E:20:6D:30:E5:79:0D:78:72:7B:37:99:09:9B';

export function GET() {
  const prints = [PLAY_SIGNING_KEY, UPLOAD_KEY, ...(process.env.ANDROID_CERT_SHA256 || '').split(',')]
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
