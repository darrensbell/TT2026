import React from 'react';
import {
  ComposedChart,
  Line,
  Bar,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ReferenceDot,
} from 'recharts';
import { CHART_THEME, THEME_COLORS } from '../../../utils/theme';
import ChartTooltip from '../components/ChartTooltip';
import { Granularity } from '../hooks/useChartData';
import { Milestone } from '../ForecastingChart';

interface Props {
  data: any[];
  today: string;
  granularity: Granularity;
  showSimulations: boolean;
  milestones: Milestone[];
  maxRevenue?: number;
}

const OverviewView: React.FC<Props> = ({
  data,
  today,
  granularity,
  showSimulations,
  milestones,
  maxRevenue,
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
      margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
    >
      <defs>
        <linearGradient id="simGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="5%" stopColor="#a855f7" stopOpacity={0.6} />
          <stop offset="95%" stopColor="#a855f7" stopOpacity={0.1} />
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
        scale="log"
        domain={[1, 'auto']}
        tickFormatter={(val) => {
          if (val === 1) return '£0';
          return `£${val >= 1000 ? (val / 1000).toFixed(0) + 'k' : val}`;
        }}
        allowDataOverflow
      />
      <Tooltip
        content={<ChartTooltip granularity={granularity} />}
        cursor={{ stroke: '#6366f1', strokeWidth: 1, strokeDasharray: '4 4' }}
        isAnimationActive={false}
      />

      {/* Today Marker */}
      {granularity === 'day' && (
        <ReferenceLine
          x={today}
          stroke="#94a3b8"
          strokeDasharray="3 3"
          label={{
            value: 'TODAY',
            fill: '#94a3b8',
            fontSize: 10,
            position: 'insideTopLeft',
          }}
        />
      )}

      {/* GUARDRAIL VISUAL: Ceiling Line */}
      {maxRevenue && maxRevenue > 0 && (
        <ReferenceLine
          y={maxRevenue}
          stroke="#ef4444"
          strokeDasharray="5 5"
          label={{
            value: 'MAX POTENTIAL (CEILING)',
            fill: '#ef4444',
            fontSize: 10,
            position: 'insideBottomLeft',
          }}
        />
      )}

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

      {showSimulations && (
        <Area
          dataKey="mc_range"
          stroke="#a855f7"
          strokeWidth={1}
          strokeOpacity={0.8}
          fill="url(#simGradient)"
          fillOpacity={1}
          connectNulls
          isAnimationActive={true}
          animationDuration={1000}
        />
      )}

      {showSimulations && (
        <Line
          type="monotone"
          dataKey="mc_p50"
          stroke="#d8b4fe"
          strokeWidth={2}
          strokeDasharray="4 4"
          dot={false}
          connectNulls
          animationDuration={1200}
        />
      )}

      <Bar
        dataKey="plot_actual"
        fill={THEME_COLORS.success}
        barSize={granularity === 'day' ? 8 : granularity === 'week' ? 20 : 40}
        radius={[2, 2, 0, 0]}
        opacity={0.9}
        animationDuration={800}
      />

      <Line
        type="monotone"
        dataKey="plot_target"
        stroke={THEME_COLORS.warning}
        strokeWidth={2}
        strokeDasharray="4 2"
        dot={false}
        activeDot={{ r: 5 }}
        animationDuration={1000}
        connectNulls
      />

      <Line
        type="monotone"
        dataKey="plot_ai"
        stroke={THEME_COLORS.pink}
        strokeWidth={2}
        strokeDasharray="2 2"
        dot={false}
        activeDot={{ r: 6 }}
        animationDuration={1500}
        connectNulls
      />

      {granularity === 'day' &&
        data.map((entry, index) =>
          entry.note && entry.date > today ? (
            <ReferenceDot
              key={`dot-${index}`}
              x={entry.date}
              y={entry.plot_target || entry.plot_ai}
              r={3}
              fill="#f43f5e"
              stroke="none"
            />
          ) : null
        )}
    </ComposedChart>
  );
};

export default OverviewView;
