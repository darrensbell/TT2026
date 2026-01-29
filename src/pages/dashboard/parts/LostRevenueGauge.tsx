import React from 'react';
import { formatCurrency } from '../../../utils/currency';
import GlassCard from '../../../components/UI/GlassCard';
import { LostRevenueMetric } from '../../../types';
import { AlertCircle } from 'lucide-react';

interface Props {
  data: LostRevenueMetric[];
}

const LostRevenueGauge: React.FC<Props> = ({ data }) => {
  const topRisks = data.slice(0, 5);
  const totalUnrealized = data.reduce(
    (acc, curr) => acc + curr.unrealizedRevenue,
    0
  );

  return (
    <GlassCard className="h-full p-0 overflow-hidden flex flex-col">
      <div className="p-5 border-b border-white/5 bg-slate-900/50">
        <div className="flex justify-between items-center mb-2">
          <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wide">
            Revenue Opportunity
          </h3>
          <span className="bg-amber-500/10 text-amber-400 text-[10px] px-2 py-0.5 rounded font-bold border border-amber-500/20">
            Est. Unsold
          </span>
        </div>
        <div className="text-2xl font-black text-amber-400 tabular-nums">
          {formatCurrency(totalUnrealized)}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {topRisks.length === 0 ? (
          <div className="p-6 text-center text-slate-500 text-xs">
            Great news! No significant inventory gaps detected.
          </div>
        ) : (
          topRisks.map((item, idx) => (
            <div
              key={idx}
              className="p-4 border-b border-white/5 hover:bg-white/5 transition-colors flex justify-between items-center"
            >
              <div className="min-w-0 flex-1 pr-4">
                <p className="text-sm font-bold text-slate-300 truncate mb-1">
                  {item.eventName}
                </p>
                <div className="flex items-center gap-2 text-[10px]">
                  <div className="w-16 h-1 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-slate-500"
                      style={{ width: `${item.occupancy}%` }}
                    ></div>
                  </div>
                  <span className="text-slate-500">{item.occupancy}% Sold</span>
                </div>
              </div>
              <div className="text-right">
                <span className="block text-sm font-bold text-amber-400">
                  {formatCurrency(item.unrealizedRevenue)}
                </span>
                <span className="text-[10px] text-slate-500 uppercase">
                  Left on table
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="p-3 bg-amber-950/20 border-t border-amber-900/20 text-[10px] text-amber-500/80 flex items-center gap-2">
        <AlertCircle className="w-3 h-3" />
        <span>Calculated based on Unsold Capacity × Current ATP</span>
      </div>
    </GlassCard>
  );
};

export default LostRevenueGauge;
