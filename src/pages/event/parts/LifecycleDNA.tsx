import React, { useMemo, useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  CartesianGrid,
} from 'recharts';
import {
  getLifecycleMetrics,
  LifecycleBucket,
} from '../../../services/analytics/lifecycle';
import ChartCard from '../../../components/Cards/ChartCard';
import { CHART_THEME, THEME_COLORS } from '../../../utils/theme';
import { SubtotalByDateEvent } from '../../../types';
import CustomChartTooltip from '../../../components/Tooltips/CustomChartTooltip';

interface Props {
  eventName: string;
  onSaleDate: string | null;
  history: SubtotalByDateEvent[];
}

const LifecycleDNA: React.FC<Props> = ({ eventName, onSaleDate, history }) => {
  const [data, setData] = useState<LifecycleBucket[]>([]);

  useEffect(() => {
    const fetchLifecycle = async () => {
      // Map SubtotalByDateEvent to simple Date/Rev format for calc
      const simpleHistory = history
        .map((h) => ({
          transaction_date: h.transaction_date || '',
          daily_revenue: Number(h.total_gross_value || 0),
          daily_tickets: 0,
        }))
        .filter((d) => d.transaction_date);

      if (onSaleDate) {
        const buckets = await getLifecycleMetrics(
          eventName,
          onSaleDate,
          simpleHistory
        );
        setData(buckets);
      }
    };
    fetchLifecycle();
  }, [eventName, onSaleDate, history]);

  const chartData = useMemo(() => {
    return data.map((b) => ({
      name: b.label.split('(')[0].trim(), // Remove days label for cleaner chart
      fullLabel: b.label,
      revenue: b.revenue,
    }));
  }, [data]);

  const hasData = chartData.some((d) => d.revenue > 0);

  return (
    <ChartCard
      title="Lifecycle DNA"
      subtitle="Revenue distribution by run phase"
      headerColor="bg-red-600"
    >
      {!hasData ? (
        <div className="flex items-center justify-center h-full text-slate-500 text-xs">
          Insufficient historical data or missing On Sale Date.
        </div>
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
          >
            <CartesianGrid {...CHART_THEME.cartesianGrid} />
            <XAxis
              dataKey="name"
              {...CHART_THEME.xAxis}
              interval={0}
              fontSize={9}
            />
            <YAxis
              {...CHART_THEME.yAxis}
              tickFormatter={(val) => `£${val / 1000}k`}
            />
            <Tooltip
              content={<CustomChartTooltip type="currency" />}
              cursor={{ fill: 'rgba(255,255,255,0.05)' }}
            />
            <Bar dataKey="revenue" radius={[4, 4, 0, 0]}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={THEME_COLORS.accent} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </ChartCard>
  );
};

export default LifecycleDNA;
