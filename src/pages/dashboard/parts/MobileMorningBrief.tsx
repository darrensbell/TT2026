import React from 'react';
import { formatCurrency, formatNumber } from '../../../utils/currency';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface Props {
  revenueYesterday: number;
  ticketsYesterday: number;
  revenueChange: number;
}

const MobileMorningBrief: React.FC<Props> = ({
  revenueYesterday,
  ticketsYesterday,
  revenueChange,
}) => {
  return (
    <div className="md:hidden mb-6 flex overflow-x-auto snap-x snap-mandatory gap-4 pb-4">
      <div className="snap-center shrink-0 w-[85vw] bg-gradient-to-r from-indigo-900 to-slate-900 p-6 rounded-2xl shadow-2xl border border-white/10">
        <p className="text-indigo-300 text-xs font-bold uppercase tracking-widest mb-1">
          Morning Brief
        </p>
        <h2 className="text-3xl font-black text-white mb-4">
          Yesterday&apos;s Numbers
        </h2>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-[10px] text-slate-400 uppercase font-bold">
              Banked Revenue
            </p>
            <p className="text-2xl font-bold text-emerald-400">
              {formatCurrency(revenueYesterday)}
            </p>
          </div>
          <div>
            <p className="text-[10px] text-slate-400 uppercase font-bold">
              Tickets Moved
            </p>
            <p className="text-2xl font-bold text-white">
              {formatNumber(ticketsYesterday)}
            </p>
          </div>
        </div>
      </div>

      <div className="snap-center shrink-0 w-[85vw] bg-slate-900 p-6 rounded-2xl shadow-2xl border border-white/10 flex flex-col justify-center">
        <p className="text-indigo-300 text-xs font-bold uppercase tracking-widest mb-4">
          Daily Momentum
        </p>
        <div className="flex items-center gap-3">
          {revenueChange >= 0 ? (
            <div className="p-3 bg-emerald-500/20 rounded-full text-emerald-400">
              <ArrowUpRight className="w-8 h-8" />
            </div>
          ) : (
            <div className="p-3 bg-red-500/20 rounded-full text-red-400">
              <ArrowDownRight className="w-8 h-8" />
            </div>
          )}
          <div>
            <span
              className={`text-3xl font-black ${revenueChange >= 0 ? 'text-emerald-400' : 'text-red-400'}`}
            >
              {Math.abs(revenueChange)}%
            </span>
            <span className="block text-xs text-slate-400 uppercase font-bold">
              {revenueChange >= 0 ? 'Growth' : 'Decline'} vs prev day
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MobileMorningBrief;
