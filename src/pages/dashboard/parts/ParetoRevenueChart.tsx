import React, { useState } from 'react';
import {
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Cell,
} from 'recharts';
import { ParetoMetric } from '../../../types';
import ChartCard from '../../../components/Cards/ChartCard';
import {
  CHART_THEME,
  THEME_COLORS,
  getColorForString,
} from '../../../utils/theme';
import CustomChartTooltip from '../../../components/Tooltips/CustomChartTooltip';

interface Props {
  data: ParetoMetric[];
}

const ParetoRevenueChart: React.FC<Props> = ({ data }) => {
  const [limit, setLimit] = useState(20);

  const visibleData = data.slice(0, limit);

  // [37] Pareto Insight Calculation
  // Find the point closest to 80% revenue
  const p80 = visibleData.find((d) => d.cumulativeRevenuePercent >= 80);
  const paretoText = p80
    ? `${Math.round(p80.cumulativeEventsPercent)}% of shows generate 80% of revenue.`
    : 'Revenue is evenly distributed across the portfolio.';

  return (
    <ChartCard
      title="Revenue Concentration"
      subtitle={`Cumulative contribution (Top ${limit})`}
      footer={
        <div className="flex flex-col gap-2">
          <div className="text-xs text-center text-emerald-400 font-bold bg-emerald-950/30 p-1.5 rounded border border-emerald-500/20">
            {paretoText}
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-500 font-bold">Zoom:</span>
            <input
              type="range"
              min="5"
              max="50"
              step="5"
              value={limit}
              onChange={(e) => setLimit(Number(e.target.value))}
              className="flex-1 accent-indigo-500 h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer"
            />
            <span className="text-white font-mono w-6 text-right">{limit}</span>
          </div>
        </div>
      }
    >
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          data={visibleData}
          margin={{ top: 20, right: 20, bottom: 20, left: 20 }}
        >
          <CartesianGrid {...CHART_THEME.cartesianGrid} />
          <XAxis
            dataKey="eventName"
            scale="band"
            {...CHART_THEME.xAxis}
            label={{
              value: 'Events (Sorted by Revenue)',
              position: 'bottom',
              fontSize: 11,
              dy: 10,
              fill: '#64748b',
            }}
          />
          <YAxis unit="%" domain={[0, 100]} {...CHART_THEME.yAxis} />
          <Tooltip
            content={<CustomChartTooltip type="number" title="Contribution" />}
            cursor={{ fill: 'rgba(255,255,255,0.05)' }}
          />
          <Legend
            verticalAlign="top"
            height={36}
            wrapperStyle={{ color: '#94a3b8' }}
          />
          <Bar dataKey="cumulativeRevenuePercent" barSize={20} name="Revenue %">
            {visibleData.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={getColorForString(entry.eventName)}
              />
            ))}
          </Bar>
          <Line
            type="monotone"
            dataKey="cumulativeRevenuePercent"
            stroke={THEME_COLORS.danger}
            strokeWidth={2}
            dot={{ r: 3, fill: THEME_COLORS.danger }}
            name="Concentration Curve"
          />
        </ComposedChart>
      </ResponsiveContainer>
    </ChartCard>
  );
};

export default ParetoRevenueChart;
