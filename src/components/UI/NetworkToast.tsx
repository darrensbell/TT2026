import React, { useEffect, useState } from 'react';
import { Wifi, WifiOff } from 'lucide-react';

const NetworkToast: React.FC = () => {
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [showReconnected, setShowReconnected] = useState(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOffline(false);
      setShowReconnected(true);
      setTimeout(() => setShowReconnected(false), 3000);
    };
    const handleOffline = () => setIsOffline(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isOffline) {
    return (
      <div className="fixed bottom-6 left-6 z-[100] animate-in slide-in-from-bottom-2 fade-in duration-300">
        <div className="flex items-center gap-3 px-4 py-3 bg-red-950/90 backdrop-blur-md border border-red-500/30 rounded-xl shadow-2xl text-red-200">
          <div className="p-2 bg-red-500/20 rounded-full animate-pulse">
            <WifiOff className="w-4 h-4 text-red-400" />
          </div>
          <div>
            <p className="text-xs font-bold text-red-100 uppercase tracking-wide">
              Connection Lost
            </p>
            <p className="text-[10px] text-red-300">
              Using cached data. Actions queued.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (showReconnected) {
    return (
      <div className="fixed bottom-6 left-6 z-[100] animate-in slide-in-from-bottom-2 fade-in duration-300">
        <div className="flex items-center gap-3 px-4 py-3 bg-emerald-950/90 backdrop-blur-md border border-emerald-500/30 rounded-xl shadow-2xl text-emerald-200">
          <div className="p-2 bg-emerald-500/20 rounded-full">
            <Wifi className="w-4 h-4 text-emerald-400" />
          </div>
          <div>
            <p className="text-xs font-bold text-emerald-100 uppercase tracking-wide">
              Back Online
            </p>
            <p className="text-[10px] text-emerald-300">
              Syncing latest data...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default NetworkToast;
