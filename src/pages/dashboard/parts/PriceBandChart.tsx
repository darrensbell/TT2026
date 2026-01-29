import React from 'react';
import {
  PieChart,
  Pie,
  Tooltip,
  ResponsiveContainer,
  Cell,
  Legend,
} from 'recharts';
import { PriceBandMetric } from '../../../types';
import ChartCard from '../../../components/Cards/ChartCard';
import { THEME_COLORS, getColorForString } from '../../../utils/theme';
import CustomChartTooltip from '../../../components/Tooltips/CustomChartTooltip';

interface Props {
  data: PriceBandMetric[];
}

const PriceBandChart: React.FC<Props> = ({ data }) => {
  // Sort data for clean sunburst
  const sorted = [...data].sort((a, b) => b.revenue - a.revenue).slice(0, 10);

  return (
    <ChartCard
      title="Price Band Efficiency"
      subtitle="Inner: Revenue £ • Outer: Volume (Qty)"
      hoverEffect
    >
      <ResponsiveContainer width="100%" height="100%">
        <PieChart margin={{ top: 10, right: 0, bottom: 10, left: 0 }}>
          {/* Inner Ring: Revenue */}
          <Pie
            data={sorted as any[]}
            dataKey="revenue"
            cx="50%"
            cy="50%"
            outerRadius={60}
            innerRadius={40}
            fill="#8884d8"
            stroke={THEME_COLORS.bg}
            strokeWidth={2}
          >
            {sorted.map((entry, index) => (
              <Cell
                key={`cell-rev-${index}`}
                fill={getColorForString(entry.name)}
              />
            ))}
          </Pie>

          {/* Outer Ring: Tickets */}
          <Pie
            data={sorted as any[]}
            dataKey="tickets"
            cx="50%"
            cy="50%"
            innerRadius={70}
            outerRadius={90}
            fill="#82ca9d"
            stroke={THEME_COLORS.bg}
            strokeWidth={1}
            label={({
              cx,
              cy,
              midAngle,
              innerRadius,
              outerRadius,
              value,
              index,
            }) => {
              // Only label big slices
              const percent = value / sorted.reduce((a, b) => a + b.tickets, 0);
              if (percent < 0.1) return null;
              return sorted[index].name.substring(0, 5);
            }}
            labelLine={false}
          >
            {sorted.map((entry, index) => (
              <Cell
                key={`cell-tix-${index}`}
                fill={getColorForString(entry.name)}
                fillOpacity={0.6}
              />
            ))}
          </Pie>

          <Tooltip content={<CustomChartTooltip type="currency" />} />
          <Legend
            layout="vertical"
            verticalAlign="middle"
            align="right"
            wrapperStyle={{ fontSize: '10px', color: '#94a3b8' }}
          />
        </PieChart>
      </ResponsiveContainer>
    </ChartCard>
  );
};

export default PriceBandChart;
