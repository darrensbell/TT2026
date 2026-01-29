import React from 'react';
import { PerformanceTimeDelta } from '../../../types';
import GlassCard from '../../../components/UI/GlassCard';
import { formatCurrency } from '../../../utils/currency';
import { Sun, Moon } from 'lucide-react';

interface Props {
  data: PerformanceTimeDelta[];
}

const MatineeEveningDelta: React.FC<Props> = ({ data }) => {
  const matinee = data.find((d) => d.time === 'Matinee') || {
    revenue: 0,
    atp: 0,
  };
  const evening = data.find((d) => d.time === 'Evening') || {
    revenue: 0,
    atp: 0,
  };

  const totalRev = matinee.revenue + evening.revenue;
  const matPct = totalRev > 0 ? (matinee.revenue / totalRev) * 100 : 0;
  const evePct = totalRev > 0 ? (evening.revenue / totalRev) * 100 : 0;

  return (
    <GlassCard className="p-6 h-full flex flex-col justify-center">
      <h3 className="text-sm font-bold text-slate-300 uppercase tracking-widest mb-6">
        Time Slot Performance
      </h3>

      <div className="flex items-center gap-4 mb-6">
        {/* Matinee Side */}
        <div className="flex-1 text-right">
          <div className="flex items-center justify-end gap-2 text-amber-400 font-bold mb-1">
            Matinee <Sun className="w-4 h-4" />
          </div>
          <div className="text-xl font-black text-white">
            {formatCurrency(matinee.revenue)}
          </div>
          <div className="text-xs text-slate-500 font-mono">
            ATP: {formatCurrency(matinee.atp)}
          </div>
        </div>

        {/* Visual Split */}
        <div className="h-16 w-1 bg-slate-800 rounded-full flex flex-col justify-end overflow-hidden relative">
          {/* Using flex-col-reverse visually by calculating heights */}
        </div>

        {/* Evening Side */}
        <div className="flex-1 text-left">
          <div className="flex items-center gap-2 text-indigo-400 font-bold mb-1">
            <Moon className="w-4 h-4" /> Evening
          </div>
          <div className="text-xl font-black text-white">
            {formatCurrency(evening.revenue)}
          </div>
          <div className="text-xs text-slate-500 font-mono">
            ATP: {formatCurrency(evening.atp)}
          </div>
        </div>
      </div>

      {/* Comparison Bar */}
      <div className="w-full h-4 bg-slate-800 rounded-full overflow-hidden flex relative">
        <div
          className="bg-amber-500 h-full transition-all duration-1000"
          style={{ width: `${matPct}%` }}
        ></div>
        <div
          className="bg-indigo-600 h-full transition-all duration-1000"
          style={{ width: `${evePct}%` }}
        ></div>

        {/* Center Marker */}
        <div className="absolute top-0 bottom-0 left-1/2 w-0.5 bg-black/50 z-10"></div>
      </div>
      <div className="flex justify-between text-[10px] font-bold text-slate-500 mt-2 uppercase">
        <span>{Math.round(matPct)}% Rev Share</span>
        <span>{Math.round(evePct)}% Rev Share</span>
      </div>
    </GlassCard>
  );
};

export default MatineeEveningDelta;
