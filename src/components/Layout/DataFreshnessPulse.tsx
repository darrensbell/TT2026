import React, { useEffect, useState } from 'react';
import { getImportLogs } from '../../services/home/homeService';
import { Clock, AlertTriangle } from 'lucide-react';

const DataFreshnessPulse: React.FC = () => {
  const [minutesAgo, setMinutesAgo] = useState<number | null>(null);

  useEffect(() => {
    const check = async () => {
      try {
        const logs = await getImportLogs(1);
        if (logs.length > 0) {
          const last = new Date(logs[0].imported_at);
          const diff = (new Date().getTime() - last.getTime()) / 60000;
          setMinutesAgo(Math.floor(diff));
        }
      } catch (e) {
        console.error(e);
      }
    };
    check();
    const timer = setInterval(check, 60000); // Check every minute
    return () => clearInterval(timer);
  }, []);

  if (minutesAgo === null) return null;

  const isStale = minutesAgo > 1440; // 24h
  const label =
    minutesAgo < 60
      ? `${minutesAgo}m ago`
      : `${Math.floor(minutesAgo / 60)}h ago`;

  return (
    <div
      className={`hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-bold transition-colors ${
        isStale
          ? 'bg-amber-500/10 border-amber-500/20 text-amber-500'
          : 'bg-slate-800/50 border-slate-700 text-slate-400'
      }`}
    >
      {isStale ? (
        <AlertTriangle className="w-3 h-3" />
      ) : (
        <Clock className="w-3 h-3" />
      )}
      <span>Data: {label}</span>
      {!isStale && (
        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse ml-1"></div>
      )}
    </div>
  );
};

export default DataFreshnessPulse;
