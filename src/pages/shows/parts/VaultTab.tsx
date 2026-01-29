import React, { useMemo } from 'react';
import {
  DollarSign,
  TrendingUp,
  Archive,
  CalendarDays,
  ArchiveRestore,
  Trash2,
  FileText,
  Layers,
  MapPin,
  Calendar,
  ArrowRight,
} from 'lucide-react';
import * as RRD from 'react-router-dom';
import MetricCard from '../../../components/Cards/MetricCard';
import ChartCard from '../../../components/Cards/ChartCard';
import GlassCard from '../../../components/UI/GlassCard';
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
import { ShowDefinition } from '../../../types';
import { VaultStats, VaultKPIs } from '../../../services/vault/vaultService';

const { Link } = RRD as any;

interface Props {
  shows: ShowDefinition[];
  stats: VaultStats[];
  kpis: VaultKPIs | null;
  onViewAutopsy: (eventName: string) => void;
  onUnarchive: (eventName: string) => void;
  onDelete: (showId: string, name: string) => void;
}

const VaultTab: React.FC<Props> = ({
  shows,
  stats,
  kpis,
  onViewAutopsy,
  onUnarchive,
  onDelete,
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

  // Group shows by event_name for the grid view
  const groupedShows = useMemo(() => {
    const map = new Map<
      string,
      ShowDefinition & {
        total_capacity: number;
        total_target: number;
        show_times: string[];
      }
    >();

    shows.forEach((s) => {
      const existing = map.get(s.event_name) || {
        ...s,
        total_capacity: 0,
        total_target: 0,
        show_times: [],
      };

      existing.total_capacity += Number(s.venue_total_capacity) || 0;
      existing.total_target += Number(s.revenue_target) || 0;

      if (!existing.show_times.includes(s.show_time)) {
        existing.show_times.push(s.show_time);
      }

      map.set(s.event_name, existing);
    });

    return Array.from(map.values()).sort((a, b) =>
      a.event_name.localeCompare(b.event_name)
    );
  }, [shows]);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
      {/* Top Row: KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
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

      {/* Middle Row: Charts */}
      {stats.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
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
                        index > 4 ? THEME_COLORS.success : THEME_COLORS.primary
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>
      )}

      {/* Bottom Row: Grid */}
      <div className="pt-6 border-t border-white/5">
        <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
          <CalendarDays className="w-5 h-5 text-slate-400" />
          Production Archive
        </h2>

        {groupedShows.length === 0 ? (
          <div className="text-center py-20 border-2 border-dashed border-slate-800 rounded-2xl bg-slate-900/30">
            <Archive className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <p className="text-slate-500 font-medium">
              No archived productions found.
            </p>
            <p className="text-xs text-slate-600 mt-1">
              Active shows will appear here when archived.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {groupedShows.map((show) => (
              <div key={show.event_name} className="relative group">
                <GlassCard
                  hoverEffect
                  className="group cursor-default h-full flex flex-col p-0 overflow-hidden"
                >
                  <div className="p-5 flex-1 bg-gradient-to-b from-slate-900/50 to-transparent">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-2">
                        <div className="p-1.5 bg-amber-500/10 rounded text-amber-500">
                          <Layers className="w-4 h-4" />
                        </div>
                        <h3
                          className="font-bold text-white group-hover:text-amber-400 transition-colors truncate max-w-[140px]"
                          title={show.event_name}
                        >
                          {show.event_name}
                        </h3>
                      </div>

                      <div className="flex gap-1">
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            onViewAutopsy(show.event_name);
                          }}
                          className="bg-slate-800 hover:bg-amber-600 text-slate-400 hover:text-white p-1.5 rounded-lg transition-all border border-white/5"
                          title="Run AI Autopsy"
                        >
                          <FileText className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onUnarchive(show.event_name)}
                          className="bg-slate-800 hover:bg-indigo-600 text-slate-400 hover:text-white p-1.5 rounded-lg transition-all border border-white/5"
                          title="Restore to Active"
                        >
                          <ArchiveRestore className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() =>
                            onDelete(show.show_id, show.event_name)
                          }
                          className="bg-slate-800 hover:bg-red-600 text-slate-400 hover:text-white p-1.5 rounded-lg transition-all border border-white/5"
                          title="Delete Permanently"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-slate-500 mb-4 pl-1">
                      <MapPin className="w-3 h-3" /> {show.venue_name}
                    </div>

                    <div className="grid grid-cols-2 gap-4 border-t border-white/5 pt-4 mt-2">
                      <div>
                        <p className="text-[9px] text-slate-500 uppercase font-bold tracking-wider">
                          Capacity
                        </p>
                        <p className="text-sm font-mono text-slate-300">
                          {formatNumber(show.total_capacity)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-[9px] text-slate-500 uppercase font-bold tracking-wider">
                          Target
                        </p>
                        <p className="text-sm font-mono text-emerald-500">
                          {formatCurrency(show.total_target)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <Link
                    to={`/event/${encodeURIComponent(show.event_name)}`}
                    className="block mt-auto"
                  >
                    <div className="px-5 py-3 bg-white/5 border-t border-white/5 flex justify-between items-center text-xs text-slate-400 hover:bg-amber-500/10 hover:text-amber-300 transition-colors">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        <span>
                          {show.show_times.length > 1
                            ? `${show.show_times.length} Shows`
                            : show.show_times[0]}
                        </span>
                      </div>
                      <span className="flex items-center gap-1 font-bold">
                        View Data <ArrowRight className="w-3 h-3" />
                      </span>
                    </div>
                  </Link>
                </GlassCard>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default VaultTab;
