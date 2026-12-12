import type { Metadata, Viewport } from 'next';

export const metadata: Metadata = {
  title: 'Lead in 21 · Equip2Lead',
  description: 'Five minutes a day for 21 days to grow as a leader. Free, in English, French and Spanish.',
  openGraph: {
    title: 'Lead in 21 · Equip2Lead',
    description: 'Five minutes a day for 21 days to grow as a leader.',
    type: 'website',
  },
};

export const viewport: Viewport = {
  themeColor: '#F97316',
  width: 'device-width',
  initialScale: 1,
};

// The coaching platform is dark; the free app is bright orange and white (V3 design: Nunito).
export default function LeadLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#FFF8F1] text-[#2B211C]" style={{ fontFamily: 'Nunito, system-ui, sans-serif' }}>
      {/* eslint-disable-next-line @next/next/no-page-custom-font */}
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Nunito:wght@500;600;700;800;900&display=swap"
      />
      {children}
    </div>
  );
}
