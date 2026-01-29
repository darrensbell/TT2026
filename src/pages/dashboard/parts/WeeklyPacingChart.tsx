import React, { useMemo } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Line,
} from 'recharts';
import { WeeklyPacingMetric } from '../../../types';
import ChartCard from '../../../components/Cards/ChartCard';
import { CHART_THEME, THEME_COLORS } from '../../../utils/theme';
import CustomChartTooltip from '../../../components/Tooltips/CustomChartTooltip';

interface Props {
  data: WeeklyPacingMetric[];
}

const WeeklyPacingChart: React.FC<Props> = ({ data }) => {
  const chartData = useMemo(() => {
    if (!data || !Array.isArray(data)) return [];
    return data;
  }, [data]);

  return (
    <ChartCard
      title="Weekly Pacing"
      subtitle="3-Week Cumulative Performance"
      headerColor="bg-indigo-500"
    >
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={chartData}
          margin={{ top: 20, right: 10, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient id="colorPacing" x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="5%"
                stopColor={THEME_COLORS.primary}
                stopOpacity={0.15}
              />
              <stop
                offset="95%"
                stopColor={THEME_COLORS.primary}
                stopOpacity={0}
              />
            </linearGradient>
          </defs>
          <CartesianGrid {...CHART_THEME.cartesianGrid} />
          <XAxis dataKey="dayName" {...CHART_THEME.xAxis} />
          <YAxis
            tickFormatter={(val) =>
              val >= 1000 ? `£${(val / 1000).toFixed(0)}k` : `£${val}`
            }
            {...CHART_THEME.yAxis}
          />
          <Tooltip content={<CustomChartTooltip type="currency" />} />
          <Legend
            verticalAlign="top"
            align="right"
            height={36}
            iconType="circle"
            wrapperStyle={{
              fontSize: '9px',
              fontWeight: 900,
              textTransform: 'uppercase',
              letterSpacing: '0.15em',
            }}
          />

          <Area
            type="monotone"
            dataKey="currentWeekCumulative"
            name="This Week"
            stroke={THEME_COLORS.primary}
            strokeWidth={3}
            fillOpacity={1}
            fill="url(#colorPacing)"
            connectNulls={false}
          />
          <Line
            type="monotone"
            dataKey="previousWeekCumulative"
            name="Prev Week"
            stroke="#475569"
            strokeWidth={2}
            strokeDasharray="5 5"
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="twoWeeksAgoCumulative"
            name="2 Wks Ago"
            stroke="#1e293b"
            strokeWidth={1}
            dot={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  );
};

export default WeeklyPacingChart;
