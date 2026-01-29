import React, { useState } from 'react';
import { Bell, AlertTriangle, Ghost, AlertOctagon } from 'lucide-react';
import { ZeroSalesShow, MissingShowDefinition } from '../../types';

interface Props {
  ghosts: MissingShowDefinition[];
  zeroSales: ZeroSalesShow[];
  redFlags: any[]; // simplified type
}

const SmartAlerts: React.FC<Props> = ({ ghosts, zeroSales, redFlags }) => {
  const [isOpen, setIsOpen] = useState(false);
  const totalAlerts = ghosts.length + zeroSales.length + redFlags.length;

  if (totalAlerts === 0) return null;

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 bg-slate-800/50 text-slate-400 hover:text-white rounded-lg transition-all border border-white/5 relative"
      >
        <Bell className="w-4 h-4" />
        <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-slate-950"></span>
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-80 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2">
          <div className="px-4 py-3 border-b border-white/10 bg-slate-950 flex justify-between items-center">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">
              Notifications
            </h3>
            <span className="text-[10px] bg-red-500 px-1.5 rounded text-white">
              {totalAlerts}
            </span>
          </div>

          <div className="max-h-80 overflow-y-auto">
            {ghosts.map((g, i) => (
              <div
                key={`ghost-${i}`}
                className="p-3 border-b border-white/5 hover:bg-white/5 flex gap-3"
              >
                <div className="p-1.5 bg-indigo-500/20 text-indigo-400 rounded h-fit">
                  <Ghost className="w-3 h-3" />
                </div>
                <div>
                  <p className="text-xs font-bold text-indigo-300">
                    Ghost Show
                  </p>
                  <p className="text-xs text-slate-400">
                    "{g.event_name}" ({g.show_time}) found in sales but not
                    configured.
                  </p>
                </div>
              </div>
            ))}
            {zeroSales.map((z, i) => (
              <div
                key={`zero-${i}`}
                className="p-3 border-b border-white/5 hover:bg-white/5 flex gap-3"
              >
                <div className="p-1.5 bg-rose-500/20 text-rose-400 rounded h-fit">
                  <AlertOctagon className="w-3 h-3" />
                </div>
                <div>
                  <p className="text-xs font-bold text-rose-300">Zero Sales</p>
                  <p className="text-xs text-slate-400">
                    {z.eventName} had 0 sales yesterday.
                  </p>
                </div>
              </div>
            ))}
            {redFlags.map((r, i) => (
              <div
                key={`flag-${i}`}
                className="p-3 border-b border-white/5 hover:bg-white/5 flex gap-3"
              >
                <div className="p-1.5 bg-amber-500/20 text-amber-400 rounded h-fit">
                  <AlertTriangle className="w-3 h-3" />
                </div>
                <div>
                  <p className="text-xs font-bold text-amber-300">
                    Low Occupancy
                  </p>
                  <p className="text-xs text-slate-400">
                    {r.event_name} is tracking below 40%.
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SmartAlerts;
