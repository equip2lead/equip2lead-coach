import TabBar from '@/components/lead/TabBar';

// The app itself is a phone-width column, centred on larger screens, with a tab bar at the bottom.
export default function AppColumn({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto min-h-screen max-w-md bg-white">
      {children}
      <TabBar />
    </div>
  );
}
