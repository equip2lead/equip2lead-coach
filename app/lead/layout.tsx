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

// The coaching platform is dark; the free app is bright orange and white.
export default function LeadLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#FFF8F1] text-[#2B211C]">
      <div className="mx-auto min-h-screen max-w-md bg-[#FFF8F1]">{children}</div>
    </div>
  );
}
