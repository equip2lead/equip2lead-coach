import type { Metadata, Viewport } from 'next';
import { Analytics } from '@vercel/analytics/next';
import Offline from '@/components/lead/Offline';

export const metadata: Metadata = {
  metadataBase: new URL('https://equip2lead.app'),
  title: 'Equip2Lead · Lead on the go',
  description: 'Everyone can lead. Five minutes a day for 21 days to grow as a leader. 100% free, in English and French (Spanish coming soon).',
  manifest: '/lead/manifest.webmanifest',
  icons: { icon: '/lead/icon-192.png', apple: '/lead/apple-touch-icon.png' },
  appleWebApp: { capable: true, title: 'Equip2Lead', statusBarStyle: 'default' },
  // The picture people see when the link is shared on WhatsApp, Facebook, LinkedIn…
  openGraph: {
    title: 'Everyone can lead · Equip2Lead',
    description: '21 days · 5 minutes a day · 100% free. Tout le monde peut diriger.',
    url: 'https://equip2lead.app',
    siteName: 'Equip2Lead',
    type: 'website',
    // Full address on purpose: on branch deployments Next.js would swap in the vercel.app address.
    images: [{ url: 'https://equip2lead.app/lead/og-en.jpg', width: 1200, height: 630, alt: 'Everyone can lead. Equip2Lead' }],
  },
  twitter: { card: 'summary_large_image', images: ['https://equip2lead.app/lead/og-en.jpg'] },
};

export const viewport: Viewport = {
  themeColor: '#F76707',
  width: 'device-width',
  initialScale: 1,
};

// The coaching platform is dark; the free app is bright orange and white (V3 design: Nunito).
export default function LeadLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-white text-[#2B211C]" style={{ fontFamily: 'Nunito, system-ui, sans-serif' }}>
      {/* eslint-disable-next-line @next/next/no-page-custom-font */}
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Nunito:wght@500;600;700;800;900&display=swap"
      />
      {children}
      <Analytics />
      <Offline />
    </div>
  );
}
