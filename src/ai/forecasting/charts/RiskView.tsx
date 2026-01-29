import React from 'react';
import {
  ComposedChart,
  Line,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import { CHART_THEME } from '../../../utils/theme';
import ChartTooltip from '../components/ChartTooltip';
import { Granularity } from '../hooks/useChartData';
import { Milestone } from '../ForecastingChart';

interface Props {
  data: any[];
  today: string;
  granularity: Granularity;
  milestones: Milestone[];
}

const RiskView: React.FC<Props> = ({
  data,
  today,
  granularity,
  milestones,
}) => {
  // Filter milestones to only show those within the visible data range
  const visibleMilestones = milestones.filter((m) => {
    if (data.length === 0) return false;
    const mDate = new Date(m.date).getTime();
    const firstDate = new Date(data[0].date).getTime();
    const lastDate = new Date(data[data.length - 1].date).getTime();
    return mDate >= firstDate && mDate <= lastDate;
  });

  return (
    <ComposedChart
      data={data}
      margin={{ top: 10, right: 30, left: 10, bottom: 0 }}
    >
      <defs>
        <linearGradient id="riskGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="5%" stopColor="#a855f7" stopOpacity={0.8} />
          <stop offset="95%" stopColor="#a855f7" stopOpacity={0.3} />
        </linearGradient>
      </defs>
      <CartesianGrid
        {...CHART_THEME.cartesianGrid}
        strokeDasharray="3 3"
        stroke="#334155"
      />
      <XAxis
        dataKey="date"
        tickFormatter={(d) =>
          new Date(d).toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'short',
          })
        }
        {...CHART_THEME.xAxis}
        minTickGap={30}
      />

      <YAxis
        {...CHART_THEME.yAxis}
        tickFormatter={(val) =>
          `£${val >= 1000 ? (val / 1000).toFixed(0) + 'k' : val}`
        }
      />
      <Tooltip
        content={<ChartTooltip granularity={granularity} />}
        cursor={{ stroke: '#a855f7', strokeWidth: 1, strokeDasharray: '4 4' }}
      />

      {/* Unified Cone: History (Zero Width) -> Future (P10-P90) */}
      <Area
        dataKey="risk_range"
        stroke="#a855f7"
        strokeWidth={1}
        strokeOpacity={0.5}
        fill="url(#riskGradient)"
        fillOpacity={1}
        name="Uncertainty Range"
        connectNulls
        animationDuration={800}
      />

      {/* Unified Line: History (Actual) -> Future (Median) */}
      <Line
        type="monotone"
        dataKey="risk_line"
        stroke="#e9d5ff" // Very Light Purple
        strokeWidth={3}
        dot={false}
        name="Revenue Trajectory"
        connectNulls
        animationDuration={800}
      />

      {/* Today Marker */}
      <ReferenceLine x={today} stroke="#94a3b8" strokeDasharray="3 3" />

      {/* Milestone Markers - Uses Snapped Date */}
      {visibleMilestones.map((m) => (
        <ReferenceLine
          key={m.label}
          x={m.snappedDate || m.date}
          stroke="#475569"
          strokeDasharray="2 2"
          label={{
            value: m.label,
            fill: '#64748B',
            fontSize: 10,
            position: 'insideTopRight',
          }}
        />
      ))}
    </ComposedChart>
  );
};

export default RiskView;
