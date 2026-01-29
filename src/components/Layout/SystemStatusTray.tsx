// I have read the Governance File
import React, { useState, useEffect, useCallback } from 'react';
import {
  Activity,
  Database,
  RefreshCw,
  ChevronUp,
  Server,
  Layers,
  History,
  Zap,
} from 'lucide-react';
import {
  getSystemStatus,
  SystemStatus,
} from '../../services/admin/getSystemStatus';
import { getImportLogs } from '../../services/home/homeService';
import { getAllShows } from '../../services/shows/getShows';
import { formatNumber } from '../../utils/formatters';
import { requestCache } from '../../services/requestCache';

const SystemStatusTray: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [status, setStatus] = useState<SystemStatus | null>(null);
  const [showCount, setShowCount] = useState<number>(0);
  const [lastIngest, setLastIngest] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchSystemMetrics = useCallback(async () => {
    setLoading(true);
    try {
      const [sysStatus, shows, logs] = await Promise.all([
        getSystemStatus(),
        getAllShows(),
        getImportLogs(1),
      ]);

      setStatus(sysStatus);
      setShowCount(shows.length);
      if (logs.length > 0) {
        const date = new Date(logs[0].imported_at);
        // Updated to show both date and time
        setLastIngest(
          date.toLocaleString([], {
            day: 'numeric',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit',
          })
        );
      }
    } catch (e) {
      console.error('System monitor failed:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSystemMetrics();
    const interval = setInterval(fetchSystemMetrics, 60000); // Pulse check every minute
    return () => clearInterval(interval);
  }, [fetchSystemMetrics]);

  const handleGlobalRefresh = () => {
    setIsRefreshing(true);
    // 1. Clear Cache
    requestCache.clear();

    // 2. Trigger Global Event (Notify other pages to reload)
    window.dispatchEvent(new CustomEvent('sales-data-updated'));

    // 3. Refresh local stats
    fetchSystemMetrics();

    // 4. Animation Timeout
    setTimeout(() => setIsRefreshing(false), 1000);
  };

  const isOnline = status?.isConnected;

  return (
    <div className="relative mt-auto px-4 pb-6">
      {/* EXPANDABLE INTELLIGENCE BRIEFING */}
      <div
        className={`
          absolute bottom-full left-4 right-4 mb-3
          bg-[#0B0F19] border border-white/10 rounded-2xl shadow-2xl overflow-hidden
          transition-all duration-300 origin-bottom z-50
          ${isOpen ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-4 scale-95 pointer-events-none'}
        `}
      >
        <div className="p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-white/5 pb-2">
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">
              Telemetry Feed
            </span>
            <div className="flex items-center gap-1.5">
              <span
                className={`w-1.5 h-1.5 rounded-full ${isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`}
              ></span>
              <span className="text-[9px] font-bold text-slate-400 uppercase">
                {isOnline ? 'Active' : 'Offline'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white/[0.02] p-3 rounded-xl border border-white/5">
              <div className="text-[8px] text-slate-500 font-black uppercase mb-1 flex items-center gap-1">
                <Database className="w-3 h-3" /> Records
              </div>
              <div className="text-sm font-mono font-bold text-white leading-none">
                {status ? formatNumber(status.recordCount) : '--'}
              </div>
            </div>
            <div className="bg-white/[0.02] p-3 rounded-xl border border-white/5">
              <div className="text-[8px] text-slate-500 font-black uppercase mb-1 flex items-center gap-1">
                <Layers className="w-3 h-3" /> Shows
              </div>
              <div className="text-sm font-mono font-bold text-indigo-400 leading-none">
                {showCount}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center text-[10px]">
              <span className="text-slate-500 font-bold uppercase flex items-center gap-1.5">
                <History className="w-3 h-3" /> Last Ingest
              </span>
              <span className="text-white font-mono text-[9px]">
                {lastIngest || 'None'}
              </span>
            </div>
            <div className="flex justify-between items-center text-[10px]">
              <span className="text-slate-500 font-bold uppercase flex items-center gap-1.5">
                <Zap className="w-3 h-3" /> Latency
              </span>
              <span className="text-emerald-400 font-mono">
                {status?.latencyMs || '--'}ms
              </span>
            </div>
          </div>

          <div className="pt-2">
            <button
              onClick={handleGlobalRefresh}
              className="w-full py-2 bg-indigo-600/20 hover:bg-indigo-600 text-indigo-400 hover:text-white border border-indigo-500/30 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all"
            >
              Purge Cache & Reload
            </button>
          </div>
        </div>
      </div>

      {/* TRIGGER BAR */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex-1 flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/5 hover:border-indigo-500/30 hover:bg-white/[0.05] transition-all group overflow-hidden relative"
        >
          <div className="flex items-center gap-3">
            <div className="relative flex h-2.5 w-2.5">
              <span
                className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isOnline ? 'bg-emerald-400' : 'bg-red-400'}`}
              ></span>
              <span
                className={`relative inline-flex rounded-full h-2.5 w-2.5 ${isOnline ? 'bg-emerald-500' : 'bg-red-500'}`}
              ></span>
            </div>
            <div className="text-left">
              <div className="text-[10px] font-black text-slate-400 group-hover:text-white uppercase tracking-widest leading-none">
                System {isOnline ? 'Live' : 'Check'}
              </div>
              <div className="text-[9px] text-slate-600 font-mono mt-0.5">
                {status ? `${status.latencyMs}ms` : 'Syncing...'}
              </div>
            </div>
          </div>
          <Server
            className={`w-3.5 h-3.5 text-slate-600 group-hover:text-indigo-400 transition-all ${isOpen ? 'rotate-180' : ''}`}
          />
        </button>

        <button
          onClick={handleGlobalRefresh}
          disabled={isRefreshing}
          className={`p-3 rounded-xl bg-white/[0.02] border border-white/5 hover:border-indigo-500/30 hover:text-indigo-400 text-slate-500 transition-all active:scale-95 ${isRefreshing ? 'opacity-50' : ''}`}
          title="Force Global Refresh"
        >
          <RefreshCw
            className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`}
          />
        </button>
      </div>
    </div>
  );
};

export default SystemStatusTray;
