import React, { useMemo } from 'react';
import {
  AreaChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  LabelList,
} from 'recharts';
import { CumulativeMetric } from '../../../types';
import ChartCard from '../../../components/Cards/ChartCard';
import {
  CHART_THEME,
  THEME_COLORS,
  getColorForString,
} from '../../../utils/theme';
import CustomChartTooltip from '../../../components/Tooltips/CustomChartTooltip';

interface Props {
  data: CumulativeMetric[];
  stackedData?: { data: any[]; bands: string[] };
}

const PREFERRED_ORDER = [
  'Premium 1',
  'Premium 2',
  'Band A',
  'Band B',
  'Band C',
  'Band D',
  'Band E',
];

const renderCustomLabel = (props: any) => {
  const { x, y, width, value, index, data, name } = props;
  if (index !== data.length - 1) return null;
  if (!value || value < 100) return null;
  return (
    <text
      x={x}
      y={y}
      dy={-5}
      dx={5}
      fill="#ffffff"
      fontSize={10}
      fontWeight="bold"
      textAnchor="start"
      style={{ textShadow: '0px 1px 3px rgba(0,0,0,0.8)' }}
    >
      {name}
    </text>
  );
};

const CumulativePacingChart: React.FC<Props> = ({ data, stackedData }) => {
  const sortedBands = useMemo(() => {
    if (!stackedData || !stackedData.bands) return [];
    const weightMap: Record<string, number> = {};
    PREFERRED_ORDER.forEach(
      (name, index) =>
        (weightMap[name.toLowerCase()] = (PREFERRED_ORDER.length - index) * 10)
    );
    return [...stackedData.bands].sort((a, b) => {
      const weightA = weightMap[a.toLowerCase()] || -1;
      const weightB = weightMap[b.toLowerCase()] || -1;
      if (weightA !== weightB) return weightA - weightB;
      return a.localeCompare(b);
    });
  }, [stackedData]);

  const renderLegend = (props: any) => {
    const { payload } = props;
    const reversedPayload = payload ? [...payload].reverse() : [];
    return (
      <ul className="flex flex-wrap justify-center gap-4 text-xs text-slate-400 mt-4">
        {reversedPayload.map((entry: any, index: number) => (
          <li key={`item-${index}`} className="flex items-center gap-1.5">
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            {entry.value}
          </li>
        ))}
      </ul>
    );
  };

  // [15] Target Reference Line Calculation (Linear Budget Pace)
  const combinedData = useMemo(() => {
    if (!stackedData || !stackedData.data.length) return [];
    const last = stackedData.data[stackedData.data.length - 1];
    const total = sortedBands.reduce((acc, b) => acc + (last[b] || 0), 0);

    // We assume a linear progression from start to end of dataset for the "Budget Pace"
    // In a real app this would use the `revenue_target` from the shows table.
    // For now, we simulate a "Linear Tracking" line.
    return stackedData.data.map((d, i) => ({
      ...d,
      budget_pace: (i / (stackedData.data.length - 1)) * total,
    }));
  }, [stackedData, sortedBands]);

  if (stackedData && stackedData.data.length > 0) {
    return (
      <ChartCard
        title="Revenue Pacing"
        subtitle="Cumulative Growth vs Linear Benchmark"
      >
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={combinedData}
            margin={{ top: 10, right: 80, left: 0, bottom: 0 }}
            syncId="eventSync"
          >
            <CartesianGrid {...CHART_THEME.cartesianGrid} />
            <XAxis
              dataKey="date"
              tickFormatter={(val) =>
                new Date(val).toLocaleDateString('en-GB', {
                  day: 'numeric',
                  month: 'short',
                })
              }
              {...CHART_THEME.xAxis}
            />
            <YAxis
              tickFormatter={(val) => `£${val / 1000}k`}
              {...CHART_THEME.yAxis}
            />
            <Tooltip
              content={<CustomChartTooltip type="currency" />}
              cursor={{
                stroke: 'rgba(255,255,255,0.1)',
                strokeWidth: 1,
                strokeDasharray: '4 4',
              }}
            />
            <Legend content={renderLegend} />

            {sortedBands.map((band, idx) => (
              <Area
                key={band}
                type="monotone"
                dataKey={band}
                stackId="1"
                stroke="none"
                fill={getColorForString(band)}
                fillOpacity={0.85}
                animationDuration={1000}
              >
                <LabelList
                  dataKey={band}
                  content={(props) =>
                    renderCustomLabel({
                      ...props,
                      name: band,
                      data: stackedData.data,
                    })
                  }
                />
              </Area>
            ))}

            {/* [15] Dotted Target Line */}
            <Line
              type="monotone"
              dataKey="budget_pace"
              stroke="#ffffff"
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={false}
              name="Budget Pace"
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </ChartCard>
    );
  }

  return null;
};

export default CumulativePacingChart;
