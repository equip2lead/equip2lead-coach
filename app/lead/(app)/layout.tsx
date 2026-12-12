// The app itself is a phone-width column, centred on larger screens.
export default function AppColumn({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto min-h-screen max-w-md bg-[#FFF8F1]">{children}</div>;
}
