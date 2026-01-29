import React from 'react';
import { SubtotalByDateEvent, ViewDailySalesStats } from '../../../types';
import { formatCurrency, formatNumber } from '../../../utils/currency';
import ChartCard from '../../../components/Cards/ChartCard';

interface Props {
  data: SubtotalByDateEvent[];
  title?: string;
  preAggregatedData?: ViewDailySalesStats[];
}

const LastWeekPerformanceTable: React.FC<Props> = ({
  data,
  title = '7-Day Ledger',
  preAggregatedData,
}) => {
  // Aggregate data by date
  const aggregated = React.useMemo(() => {
    if (preAggregatedData && preAggregatedData.length > 0) {
      return preAggregatedData.slice(0, 7).map((d) => ({
        date: d.transaction_date,
        revenue: Number(d.daily_revenue),
        tickets: Number(d.daily_tickets),
        yield:
          Number(d.daily_tickets) > 0
            ? Number(d.daily_revenue) / Number(d.daily_tickets)
            : 0,
      }));
    }

    const map = new Map<string, { revenue: number; tickets: number }>();
    const sortedRaw = [...data].sort(
      (a, b) =>
        new Date(b.transaction_date || '').getTime() -
        new Date(a.transaction_date || '').getTime()
    );
    const uniqueDates = Array.from(
      new Set(sortedRaw.map((d) => d.transaction_date))
    ).slice(0, 7);

    data.forEach((d) => {
      if (d.transaction_date && uniqueDates.includes(d.transaction_date)) {
        const curr = map.get(d.transaction_date) || { revenue: 0, tickets: 0 };
        map.set(d.transaction_date, {
          revenue: curr.revenue + Number(d.total_gross_value || 0),
          tickets: curr.tickets + Number(d.total_tickets_sold || 0),
        });
      }
    });

    return Array.from(map.entries())
      .map(([date, val]) => ({
        date,
        ...val,
        yield: val.tickets > 0 ? val.revenue / val.tickets : 0,
      }))
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [data, preAggregatedData]);

  return (
    <ChartCard title={title} height="auto">
      <div className="w-full">
        <table className="w-full text-sm text-left">
          <thead>
            <tr className="text-slate-500 border-b border-slate-800/50 uppercase tracking-wider text-[10px] font-bold">
              <th className="px-4 py-2">Date</th>
              <th className="px-4 py-2 text-right">Vol</th>
              <th className="px-4 py-2 text-right">Gross</th>
              <th className="px-4 py-2 text-right">ATP</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/50">
            {aggregated.map((row, idx) => (
              <tr
                key={row.date}
                className={`hover:bg-white/5 transition-colors ${idx % 2 === 0 ? 'bg-white/[0.02]' : ''}`}
              >
                <td className="px-4 py-3 font-medium text-slate-300">
                  {new Date(row.date).toLocaleDateString('en-GB', {
                    weekday: 'short',
                    day: 'numeric',
                    month: 'short',
                  })}
                </td>
                <td className="px-4 py-3 text-right text-slate-400">
                  {formatNumber(row.tickets)}
                </td>
                <td className="px-4 py-3 text-right font-bold text-emerald-400 font-mono">
                  {formatCurrency(row.revenue)}
                </td>
                <td className="px-4 py-3 text-right text-indigo-300 font-mono">
                  {formatCurrency(row.yield)}
                </td>
              </tr>
            ))}
            {aggregated.length === 0 && (
              <tr>
                <td
                  colSpan={4}
                  className="px-6 py-8 text-center text-slate-500 italic"
                >
                  No sales data found for this period.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </ChartCard>
  );
};

export default LastWeekPerformanceTable;
