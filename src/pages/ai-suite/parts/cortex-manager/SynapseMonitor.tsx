
import React from 'react';
import { Activity } from 'lucide-react';

interface Props {
  isRunning: boolean;
  status: string;
  count: number;
}

const SynapseMonitor: React.FC<Props> = ({ isRunning, status, count }) => {
  if (!isRunning && count === 0) return null;

  // Visual progress calculation (capped at 100%, min 5% for visibility)
  const progressPct = Math.min(100, Math.max(5, (count / 5000) * 100));

  return (
    <div className="bg-slate-950 border-t border-indigo-500/30 p-4 animate-in slide-in-from-bottom-2">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2 text-indigo-400 text-xs font-mono font-bold uppercase tracking-wider">
          <Activity className="w-4 h-4 animate-pulse" />
          Synapse Monitor Active
        </div>
        <span className="text-xs text-slate-500 font-mono">{count.toLocaleString()} rows processed</span>
      </div>
      
      <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden mb-2">
         <div 
            className="h-full bg-indigo-500 transition-all duration-300 ease-out" 
            style={{ width: `${progressPct}%` }} 
         ></div>
      </div>
      
      <div className="text-xs text-slate-400 font-mono truncate">
         {">"} {status}
      </div>
    </div>
  );
};

export default SynapseMonitor;
