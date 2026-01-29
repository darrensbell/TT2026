// I have read the Governance File
import React from 'react';
import { formatCurrency, formatNumber } from '../../../utils/formatters';
import { TrendingUp, ArrowDownWideNarrow } from 'lucide-react';

interface Props {
  data: any[];
}

const TicketBandReport: React.FC<Props> = ({ data }) => {
  // Sort by revenue descending by default
  const sortedData = [...data].sort((a, b) => b.revenue - a.revenue);

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="overflow-hidden border border-white/[0.05] rounded-xl bg-slate-950/50">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-900/80 border-b border-white/[0.05]">
              <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">
                Price Band
              </th>
              <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] text-right">
                Sold Qty
              </th>
              <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] text-right">
                Gross Rev
              </th>
              <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] text-right">
                Yield (ATP)
              </th>
              <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] text-right">
                Efficiency
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.02]">
            {sortedData.map((row, idx) => {
              const yieldColor =
                row.atp > 80
                  ? 'text-emerald-400'
                  : row.atp > 50
                    ? 'text-indigo-400'
                    : 'text-slate-400';
              const maxRev = sortedData[0]?.revenue || 1;
              const efficiencyPct = (row.revenue / maxRev) * 100;

              return (
                <tr
                  key={idx}
                  className="group hover:bg-white/[0.02] transition-colors"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-1 h-4 bg-indigo-500/40 rounded-full group-hover:bg-indigo-500 transition-colors"></div>
                      <span className="text-sm font-bold text-slate-200">
                        {row.band}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right text-sm font-mono text-slate-400">
                    {formatNumber(row.tickets)}
                  </td>
                  <td className="px-6 py-4 text-right text-sm font-black text-white tabular-nums">
                    {formatCurrency(row.revenue)}
                  </td>
                  <td
                    className={`px-6 py-4 text-right text-sm font-bold tabular-nums ${yieldColor}`}
                  >
                    {formatCurrency(row.atp)}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-3">
                      <div className="w-24 h-1 bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-indigo-500/50"
                          style={{ width: `${efficiencyPct}%` }}
                        ></div>
                      </div>
                      <span className="text-[10px] font-black text-slate-600 w-8">
                        {Math.round(efficiencyPct)}%
                      </span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-4 p-4 bg-indigo-500/5 border border-indigo-500/10 rounded-xl flex items-start gap-3">
        <TrendingUp className="w-4 h-4 text-indigo-400 mt-0.5" />
        <p className="text-xs text-slate-500 leading-relaxed">
          <strong className="text-indigo-300">Yield Analysis:</strong> The top
          performing band by revenue is{' '}
          <span className="text-white font-bold">{sortedData[0]?.band}</span>,
          contributing{' '}
          <span className="text-white font-bold">
            {formatCurrency(sortedData[0]?.revenue)}
          </span>{' '}
          to the total gross. Bands are sorted by total commercial weight.
        </p>
      </div>
    </div>
  );
};

export default TicketBandReport;
