import React from 'react';
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { PriceBandEfficiencyPoint } from '../../../types';
import ChartCard from '../../../components/Cards/ChartCard';
import {
  CHART_THEME,
  THEME_COLORS,
  getColorForString,
} from '../../../utils/theme';
import { formatCurrency, formatNumber } from '../../../utils/currency';

interface Props {
  data: PriceBandEfficiencyPoint[];
}

const PriceBandMatrix: React.FC<Props> = ({ data }) => {
  return (
    <ChartCard
      title="Price Band Efficiency"
      subtitle="Volume (X) vs Yield (Y) Matrix"
      hoverEffect
    >
      <ResponsiveContainer width="100%" height="100%">
        <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 10 }}>
          <CartesianGrid {...CHART_THEME.cartesianGrid} />
          <XAxis
            type="number"
            dataKey="volume"
            name="Volume"
            {...CHART_THEME.xAxis}
            label={{
              value: 'Tickets Sold',
              position: 'bottom',
              offset: 0,
              fill: '#64748b',
              fontSize: 10,
            }}
          />
          <YAxis
            type="number"
            dataKey="yield"
            name="Yield"
            unit="£"
            {...CHART_THEME.yAxis}
            label={{
              value: 'Avg Price',
              angle: -90,
              position: 'insideLeft',
              fill: '#64748b',
              fontSize: 10,
            }}
          />
          <Tooltip
            cursor={{ strokeDasharray: '3 3' }}
            content={({ active, payload }) => {
              if (active && payload && payload.length) {
                const pt = payload[0].payload;
                return (
                  <div className="bg-slate-900 border border-slate-700 p-3 rounded shadow-xl text-xs">
                    <p className="font-bold text-white mb-2">{pt.name}</p>
                    <p className="text-slate-400">
                      Vol:{' '}
                      <span className="text-white">
                        {formatNumber(pt.volume)}
                      </span>
                    </p>
                    <p className="text-slate-400">
                      Yield:{' '}
                      <span className="text-emerald-400">
                        {formatCurrency(pt.yield)}
                      </span>
                    </p>
                    <p className="text-slate-400">
                      Total:{' '}
                      <span className="text-indigo-400">
                        {formatCurrency(pt.revenue)}
                      </span>
                    </p>
                  </div>
                );
              }
              return null;
            }}
          />
          <Scatter name="Bands" data={data}>
            {data.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={getColorForString(entry.name)}
                fillOpacity={0.7}
                stroke={THEME_COLORS.bg}
                strokeWidth={1}
              />
            ))}
          </Scatter>
        </ScatterChart>
      </ResponsiveContainer>
    </ChartCard>
  );
};

export default PriceBandMatrix;
