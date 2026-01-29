import React, { useMemo } from 'react';
import { Archive, CalendarDays, TrendingUp, DollarSign } from 'lucide-react';
import Header from '../../../components/Layout/Header';
import MetricCard from '../../../components/Cards/MetricCard';
import ChartCard from '../../../components/Cards/ChartCard';
import { VaultStats, VaultKPIs } from '../../../services/vault/vaultService';
import { ShowDefinition } from '../../../types';
import { formatCurrency, formatNumber } from '../../../utils/currency';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from 'recharts';
import { CHART_THEME, THEME_COLORS } from '../../../utils/theme';
import ArchivedEventGrid from './ArchivedEventGrid';

interface Props {
  loading: boolean;
  stats: VaultStats[];
  kpis: VaultKPIs | null;
  shows: ShowDefinition[];
  onViewAutopsy: (eventName: string) => void;
}

const VaultDashboard: React.FC<Props> = ({
  loading,
  stats,
  kpis,
  shows,
  onViewAutopsy,
}) => {
  const seasonalityData = useMemo(() => {
    const months = new Map<number, { name: string; value: number }>();
    stats.forEach((s) => {
      const curr = months.get(s.month_num) || { name: s.month_name, value: 0 };
      curr.value += s.total_revenue;
      months.set(s.month_num, curr);
    });
    return Array.from(months.values());
  }, [stats]);

  const dowData = useMemo(() => {
    const days = new Map<number, { name: string; value: number }>();
    stats.forEach((s) => {
      const curr = days.get(s.day_num) || { name: s.day_name, value: 0 };
      curr.value += s.total_revenue;
      days.set(s.day_num, curr);
    });
    return Array.from(days.entries())
      .sort((a, b) => a[0] - b[0])
      .map((d) => d[1]);
  }, [stats]);

  return (
    <div className="h-full flex flex-col bg-transparent font-sans">
      <Header />

      <main className="flex-1 overflow-y-auto p-6 scroll-smooth">
        <div className="max-w-[1600px] mx-auto">
          <div className="mb-8 flex items-center gap-4">
            <div className="p-3 bg-amber-500/10 rounded-xl text-amber-500 border border-amber-500/20">
              <Archive className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-white">TheatreVAULT™</h1>
              <p className="text-slate-400">
                Historical Intelligence & Post-Mortem Analysis
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <MetricCard
              title="Total Archived Gross"
              value={formatCurrency(kpis?.lifetime_gross || 0)}
              icon={DollarSign}
              variant="neutral"
            />
            <MetricCard
              title="Lifetime Tickets"
              value={formatNumber(kpis?.lifetime_tickets || 0)}
              icon={TrendingUp}
              variant="neutral"
            />
            <MetricCard
              title="Portfolio ATP"
              value={formatCurrency(kpis?.lifetime_atp || 0)}
              icon={TrendingUp}
              variant="neutral"
            />
            <MetricCard
              title="Archived Shows"
              value={kpis?.archived_count || 0}
              icon={Archive}
              variant="neutral"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-12">
            <ChartCard
              title="Seasonality Heatmap"
              subtitle="Revenue by Month (Aggregated)"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={seasonalityData}
                  margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                >
                  <CartesianGrid {...CHART_THEME.cartesianGrid} />
                  <XAxis
                    dataKey="name"
                    {...CHART_THEME.xAxis}
                    tick={{ fontSize: 10, fill: '#64748B' }}
                    interval={0}
                  />
                  <YAxis
                    {...CHART_THEME.yAxis}
                    tickFormatter={(v) => `£${v / 1000}k`}
                  />
                  <Tooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
                  <Bar
                    dataKey="value"
                    fill={THEME_COLORS.accent}
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Day-of-Week DNA" subtitle="Revenue Weighting">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={dowData}
                  margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                >
                  <CartesianGrid {...CHART_THEME.cartesianGrid} />
                  <XAxis dataKey="name" {...CHART_THEME.xAxis} />
                  <YAxis
                    {...CHART_THEME.yAxis}
                    tickFormatter={(v) => `£${v / 1000}k`}
                  />
                  <Tooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                    {dowData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={
                          index > 4
                            ? THEME_COLORS.success
                            : THEME_COLORS.primary
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            <CalendarDays className="w-5 h-5 text-slate-400" />
            Production Archive
          </h2>
          <ArchivedEventGrid shows={shows} onViewAutopsy={onViewAutopsy} />
        </div>
      </main>
    </div>
  );
};

export default VaultDashboard;
