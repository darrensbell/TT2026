import React, { useMemo } from 'react';
import {
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  ReferenceArea,
} from 'recharts';
import { SubtotalByDateEvent } from '../../../types';
import ChartCard from '../../../components/Cards/ChartCard';
import { CHART_THEME, THEME_COLORS } from '../../../utils/theme';
import CustomChartTooltip from '../../../components/Tooltips/CustomChartTooltip';

interface Props {
  data: SubtotalByDateEvent[];
}

const EventSalesChart: React.FC<Props> = ({ data }) => {
  const chartData = useMemo(() => {
    return data.map((d) => ({
      ...d,
      total_gross_value:
        (Number(d.total_gross_value) || 0) <= 10
          ? 10
          : Number(d.total_gross_value),
      atp:
        (d.total_tickets_sold || 0) > 0
          ? Math.round(
              (Number(d.total_gross_value) || 0) /
                (Number(d.total_tickets_sold) || 1)
            )
          : 0,
    }));
  }, [data]);

  // [16] Weekend Highlights
  // Identify ranges of dates that are Sat/Sun
  const weekendAreas = useMemo(() => {
    if (chartData.length === 0) return [];
    const areas: { x1: string; x2: string }[] = [];

    chartData.forEach((d, i) => {
      if (!d.transaction_date) return;
      const date = new Date(d.transaction_date);
      const day = date.getDay(); // 0=Sun, 6=Sat

      if (day === 0 || day === 6) {
        // If previous day was also weekend, extend it, else start new
        const prev = areas[areas.length - 1];
        if (prev && prev.x2 === chartData[i - 1]?.transaction_date) {
          prev.x2 = d.transaction_date;
        } else {
          areas.push({ x1: d.transaction_date, x2: d.transaction_date });
        }
      }
    });
    return areas;
  }, [chartData]);

  const domainMax = useMemo(() => {
    const maxVal = Math.max(...chartData.map((d) => d.total_gross_value), 100);
    return maxVal * 1.1;
  }, [chartData]);

  return (
    <ChartCard
      title="Sales Timeline"
      subtitle="Gross Revenue (Log Scale) & Daily ATP"
    >
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          data={chartData}
          margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
          syncId="eventSync"
        >
          <defs>
            <linearGradient id="colorEventValue" x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="5%"
                stopColor={THEME_COLORS.secondary}
                stopOpacity={0.3}
              />
              <stop
                offset="95%"
                stopColor={THEME_COLORS.secondary}
                stopOpacity={0}
              />
            </linearGradient>
          </defs>
          <CartesianGrid {...CHART_THEME.cartesianGrid} />

          {/* Weekend Highlights */}
          {weekendAreas.map((area, i) => (
            <ReferenceArea
              key={i}
              x1={area.x1}
              x2={area.x2}
              yAxisId="left"
              fill="#ffffff"
              fillOpacity={0.05}
            />
          ))}

          <XAxis
            dataKey="transaction_date"
            tickFormatter={(val) =>
              new Date(val).toLocaleDateString('en-GB', {
                day: 'numeric',
                month: 'short',
              })
            }
            {...CHART_THEME.xAxis}
          />
          <YAxis
            yAxisId="left"
            scale="log"
            domain={[10, domainMax]}
            allowDataOverflow
            tickFormatter={(val) => {
              if (val <= 10) return '£0';
              if (val >= 1000) return `£${(val / 1000).toFixed(0)}k`;
              return `£${val}`;
            }}
            {...CHART_THEME.yAxis}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            tickFormatter={(val) => `£${val}`}
            {...CHART_THEME.yAxis}
            tick={{ ...CHART_THEME.yAxis.tick, fill: THEME_COLORS.warning }}
          />
          <Tooltip
            content={<CustomChartTooltip type="currency" />}
            cursor={{
              stroke: 'rgba(255,255,255,0.1)',
              strokeWidth: 1,
              strokeDasharray: '4 4',
            }}
          />
          <Legend />
          <Area
            yAxisId="left"
            type="monotone"
            dataKey="total_gross_value"
            name="Daily Gross"
            stroke={THEME_COLORS.secondary}
            strokeWidth={2}
            fillOpacity={1}
            fill="url(#colorEventValue)"
          />
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="atp"
            name="Daily ATP"
            stroke={THEME_COLORS.warning}
            strokeWidth={2}
            dot={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </ChartCard>
  );
};

export default EventSalesChart;
