'use client';

import CrashScreen from '@/components/lead/CrashScreen';

export default function LeadError(props: { error: Error & { digest?: string }; reset: () => void }) {
  return <CrashScreen {...props} />;
}
