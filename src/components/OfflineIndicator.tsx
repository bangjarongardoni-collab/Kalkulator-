import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 px-3.5 py-2 rounded-lg bg-[#171410] border border-[#C89D3C]/45 text-[#FBF8F1] text-xs font-medium shadow-lg flex items-center gap-2 whitespace-nowrap pointer-events-none"
    >
      <WifiOff className="w-3.5 h-3.5 text-[#E5C158]" />
      <span>Mode Offline — tetap dapat digunakan</span>
    </div>
  );
};
