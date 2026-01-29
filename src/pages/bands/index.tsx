// I have read the Governance File
import React, { useEffect, useState, useMemo } from 'react';
import Header from '../../components/Layout/Header';
import { supabase } from '../../supabaseClient/client';
import { formatCurrency, formatNumber } from '../../utils/formatters';
import {
  Loader2,
  TrendingUp,
  Ticket,
  Info,
  LayoutGrid,
  ArrowDownWideNarrow,
} from 'lucide-react';

interface BandEventRow {
  event_name: string;
  price_band_name: string;
  total_tickets: number;
  total_revenue: number;
  transaction_count: number;
  atp: number;
}

const TicketBandLedger: React.FC = () => {
  const [data, setData] = useState<BandEventRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPivotData = async () => {
      // Query subtotal_by_date_event but we need band-level granularity per event
      // We will use the raw sales table with an optimized group by for this specific ledger
      const { data: raw, error } = await supabase
        .from('sales')
        .select('event_name, price_band_name, sold_tickets, sold_gross_value')
        .not('price_band_name', 'is', null);

      if (error) {
        console.error(error);
        setLoading(false);
        return;
      }

      // Perform pivot aggregation in-memory for maximum speed and logic control
      const pivotMap = new Map<string, BandEventRow>();

      raw.forEach((row) => {
        const key = `${row.event_name}|${row.price_band_name}`;
        const existing = pivotMap.get(key) || {
          event_name: row.event_name,
          price_band_name: row.price_band_name,
          total_tickets: 0,
          total_revenue: 0,
          transaction_count: 0,
          atp: 0,
        };

        existing.total_tickets += Number(row.sold_tickets || 0);
        existing.total_revenue += Number(row.sold_gross_value || 0);
        existing.transaction_count += 1;
        pivotMap.set(key, existing);
      });

      const processed = Array.from(pivotMap.values()).map((r) => ({
        ...r,
        atp: r.total_tickets > 0 ? r.total_revenue / r.total_tickets : 0,
      }));

      // Sort by Event then by Revenue
      setData(
        processed.sort(
          (a, b) =>
            a.event_name.localeCompare(b.event_name) ||
            b.total_revenue - a.total_revenue
        )
      );
      setLoading(false);
    };

    fetchPivotData();
  }, []);

  const totalRev = useMemo(
    () => data.reduce((acc, curr) => acc + curr.total_revenue, 0),
    [data]
  );

  return (
    <div className="h-full flex flex-col bg-[#000000] font-sans">
      <Header />

      <main className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="max-w-[1400px] mx-auto">
          <div className="mb-10 flex justify-between items-end border-b border-white/5 pb-8">
            <div>
              <div className="flex items-center gap-3 text-indigo-500 text-[10px] font-black uppercase tracking-[0.4em] mb-4">
                <LayoutGrid className="w-4 h-4" />
                Granular Audit Registry
              </div>
              <h1 className="text-5xl font-black text-white tracking-tighter">
                Event Band Ledger
              </h1>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">
                Portfolio Gross
              </p>
              <p className="text-4xl font-black text-emerald-400 tabular-nums">
                {formatCurrency(totalRev)}
              </p>
            </div>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center h-64 text-slate-500">
              <Loader2 className="w-10 h-10 animate-spin mb-4 text-indigo-600" />
              <p className="font-bold uppercase tracking-widest text-xs">
                Pivoting Data Points...
              </p>
            </div>
          ) : (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
              <div className="border border-white/10 rounded-[2rem] overflow-hidden bg-white/[0.01] shadow-2xl">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-900 border-b border-white/10">
                      <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">
                        Production / Price Point
                      </th>
                      <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] text-right">
                        Volume
                      </th>
                      <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] text-right">
                        Gross Rev
                      </th>
                      <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] text-right">
                        Yield (ATP)
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.03]">
                    {data.map((row, idx) => {
                      const isFirstInEvent =
                        idx === 0 ||
                        data[idx - 1].event_name !== row.event_name;
                      const isHighYield = row.atp > 85;

                      return (
                        <React.Fragment key={idx}>
                          {isFirstInEvent && (
                            <tr className="bg-white/[0.02]">
                              <td
                                colSpan={4}
                                className="px-8 py-3 text-[11px] font-black text-indigo-400 uppercase tracking-widest border-t border-white/5"
                              >
                                {row.event_name}
                              </td>
                            </tr>
                          )}
                          <tr className="group hover:bg-white/[0.03] transition-all duration-300">
                            <td className="px-8 py-4">
                              <div className="flex items-center gap-4 pl-4">
                                <div
                                  className={`w-1.5 h-1.5 rounded-full ${isHighYield ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-slate-700'}`}
                                ></div>
                                <span className="text-base font-bold text-slate-200 group-hover:text-white transition-colors">
                                  {row.price_band_name}
                                </span>
                              </div>
                            </td>
                            <td className="px-8 py-4 text-right font-mono text-sm text-slate-400">
                              {formatNumber(row.total_tickets)}
                            </td>
                            <td className="px-8 py-4 text-right font-black text-white tabular-nums">
                              {formatCurrency(row.total_revenue)}
                            </td>
                            <td
                              className={`px-8 py-4 text-right font-black tabular-nums ${isHighYield ? 'text-emerald-400' : 'text-slate-500'}`}
                            >
                              {formatCurrency(row.atp)}
                            </td>
                          </tr>
                        </React.Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6 pb-20">
                <div className="p-8 rounded-[2.5rem] bg-indigo-600/5 border border-indigo-500/20 flex gap-6 items-center">
                  <div className="p-4 bg-indigo-600 rounded-2xl text-white">
                    <TrendingUp className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 className="text-indigo-400 font-black uppercase text-[10px] tracking-widest mb-1">
                      Portfolio Leader
                    </h3>
                    <p className="text-white text-2xl font-bold">
                      {data[0]?.event_name || '--'}
                    </p>
                    <p className="text-slate-500 text-xs mt-1 font-mono uppercase">
                      Highest Grossing Sub-Sector
                    </p>
                  </div>
                </div>
                <div className="p-8 rounded-[2.5rem] bg-slate-900/50 border border-white/5 flex gap-6 items-start">
                  <div className="p-4 bg-slate-800 rounded-2xl text-slate-400">
                    <Info className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 className="text-slate-500 font-black uppercase text-[10px] tracking-widest mb-1">
                      Audit Logic
                    </h3>
                    <p className="text-slate-400 text-sm leading-relaxed max-w-md">
                      This ledger automatically pivots raw transaction data to
                      identify yield outliers. High yield tiers (&gt; £85) are
                      automatically flagged in emerald for priority analysis.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default TicketBandLedger;
