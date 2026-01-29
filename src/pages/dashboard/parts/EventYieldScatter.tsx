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
  ZAxis,
} from 'recharts';
import { YieldScatterPoint } from '../../../types';
import { formatCurrency } from '../../../utils/currency';
import ChartCard from '../../../components/Cards/ChartCard';
import { CHART_THEME, THEME_COLORS } from '../../../utils/theme';
import * as RRD from 'react-router-dom';

const { useNavigate } = RRD as any;

interface Props {
  data: YieldScatterPoint[];
}

const EventYieldScatter: React.FC<Props> = ({ data }) => {
  const navigate = useNavigate();

  const handleDotClick = (point: any) => {
    if (point && point.event_name) {
      navigate(`/event/${encodeURIComponent(point.event_name)}`);
    }
  };

  return (
    <ChartCard
      title="Event Yield Matrix"
      subtitle="Occupancy % vs ATP (Click to View)"
    >
      <ResponsiveContainer width="100%" height="100%">
        <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 0 }}>
          <CartesianGrid {...CHART_THEME.cartesianGrid} />
          <XAxis
            type="number"
            dataKey="occupancy"
            name="Occupancy"
            unit="%"
            domain={[0, 100]}
            {...CHART_THEME.xAxis}
            label={{
              value: 'Occupancy %',
              position: 'bottom',
              offset: 0,
              fill: '#64748b',
              fontSize: 12,
            }}
          />
          <YAxis
            type="number"
            dataKey="atp"
            name="ATP"
            unit="£"
            {...CHART_THEME.yAxis}
            label={{
              value: 'Avg Price (£)',
              angle: -90,
              position: 'insideLeft',
              fill: '#64748b',
              fontSize: 12,
            }}
          />
          <ZAxis dataKey="revenue" range={[60, 400]} name="Revenue" />
          <Tooltip
            cursor={{ strokeDasharray: '3 3', stroke: '#ffffff50' }}
            content={({ active, payload }) => {
              if (active && payload && payload.length) {
                const pt = payload[0].payload;
                return (
                  <div className="bg-slate-900 border border-white/10 p-3 rounded shadow-xl text-xs">
                    <p className="font-bold text-white mb-1">{pt.event_name}</p>
                    <p className="text-slate-400">
                      Occ:{' '}
                      <span className="text-emerald-400">{pt.occupancy}%</span>
                    </p>
                    <p className="text-slate-400">
                      ATP:{' '}
                      <span className="text-indigo-400">
                        {formatCurrency(pt.atp)}
                      </span>
                    </p>
                    <p className="text-[10px] text-slate-500 mt-1 uppercase tracking-wider">
                      Click to view detail
                    </p>
                  </div>
                );
              }
              return null;
            }}
          />
          <Scatter
            name="Events"
            data={data}
            fill={THEME_COLORS.pink}
            onClick={handleDotClick}
            cursor="pointer"
          >
            {data.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fillOpacity={0.7}
                className="hover:opacity-100 transition-opacity"
              />
            ))}
          </Scatter>
        </ScatterChart>
      </ResponsiveContainer>
    </ChartCard>
  );
};

export default EventYieldScatter;
