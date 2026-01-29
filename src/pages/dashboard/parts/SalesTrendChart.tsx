import React, { useMemo, useState } from 'react';
import {
  ComposedChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  ReferenceArea,
} from 'recharts';
import { SubtotalByDateEvent } from '../../../types';
import { formatDate } from '../../../utils/formatters';
import ChartCard from '../../../components/Cards/ChartCard';
import { getChartTheme, getColorForString } from '../../../utils/theme';
import CustomChartTooltip from '../../../components/Tooltips/CustomChartTooltip';

interface Props {
  data: SubtotalByDateEvent[];
}

const SalesTrendChart: React.FC<Props> = React.memo(({ data }) => {
  const chartTheme = getChartTheme();
  const [scrubValue, setScrubValue] = useState(100);

  const { chartData, eventKeys, weekendAreas } = useMemo(() => {
    if (!data || data.length === 0)
      return { chartData: [], eventKeys: [], weekendAreas: [] };

    const events = new Set<string>();
    data.forEach((d) => {
      if (d.event_name) events.add(d.event_name);
    });
    const eventKeysArr = Array.from(events).sort();

    const limitCount = Math.ceil((data.length / 100) * scrubValue);
    const visibleData = data.slice(0, limitCount);

    const sortedRaw = [...visibleData].sort(
      (a, b) =>
        new Date(a.transaction_date!).getTime() -
        new Date(b.transaction_date!).getTime()
    );
    const startDate = new Date(sortedRaw[0].transaction_date!);
    const endDate = new Date(sortedRaw[sortedRaw.length - 1].transaction_date!);

    const dataMap = new Map<string, SubtotalByDateEvent[]>();
    visibleData.forEach((d) => {
      const list = dataMap.get(d.transaction_date!) || [];
      list.push(d);
      dataMap.set(d.transaction_date!, list);
    });

    const processedData = [];
    const areas: { x1: string; x2: string }[] = [];
    const runningTotals: Record<string, number> = {};
    eventKeysArr.forEach((k) => (runningTotals[k] = 0));

    let current = new Date(startDate);
    while (current <= endDate) {
      const dateStr = current.toISOString().split('T')[0];
      const daySales = dataMap.get(dateStr) || [];

      if (current.getDay() === 0 || current.getDay() === 6) {
        const prev = areas[areas.length - 1];
        if (prev && prev.x2 === processedData[processedData.length - 1]?.date)
          prev.x2 = dateStr;
        else areas.push({ x1: dateStr, x2: dateStr });
      }

      daySales.forEach((s) => {
        const name = s.event_name || 'Other';
        if (runningTotals[name] !== undefined)
          runningTotals[name] += Number(s.total_gross_value || 0);
      });

      const point: any = { date: dateStr };
      eventKeysArr.forEach((key) => {
        point[key] = runningTotals[key];
      });
      processedData.push(point);
      current.setDate(current.getDate() + 1);
    }

    return {
      chartData: processedData,
      eventKeys: eventKeysArr,
      weekendAreas: areas,
    };
  }, [data, scrubValue]);

  return (
    <ChartCard
      title="Executive Portfolio Pacing"
      subtitle="Cumulative Revenue Tracking"
      headerColor="bg-indigo-500"
      footer={
        <div className="flex flex-col gap-2">
          <div className="flex justify-between items-center text-[9px] font-black text-slate-500 uppercase tracking-widest">
            <span>Timeline View</span>
            <span>{scrubValue}% Intensity</span>
          </div>
          <input
            type="range"
            min="1"
            max="100"
            value={scrubValue}
            onChange={(e) => setScrubValue(parseInt(e.target.value))}
            className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
          />
        </div>
      }
    >
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          data={chartData}
          margin={{ top: 20, right: 20, left: 0, bottom: 0 }}
        >
          <defs>
            {eventKeys.map((key, idx) => (
              <linearGradient
                key={`grad-${idx}`}
                id={`color-${idx}`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="5%"
                  stopColor={getColorForString(key)}
                  stopOpacity={0.4}
                />
                <stop
                  offset="95%"
                  stopColor={getColorForString(key)}
                  stopOpacity={0}
                />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid {...chartTheme.cartesianGrid} />
          {weekendAreas.map((area, i) => (
            <ReferenceArea
              key={i}
              x1={area.x1}
              x2={area.x2}
              fill="white"
              fillOpacity={0.03}
            />
          ))}
          <XAxis
            dataKey="date"
            tickFormatter={(val) =>
              formatDate(val, { day: 'numeric', month: 'short' })
            }
            {...chartTheme.xAxis}
            minTickGap={60}
          />
          <YAxis
            tickFormatter={(val) =>
              val >= 1000 ? `£${(val / 1000).toFixed(0)}k` : `£${val}`
            }
            {...chartTheme.yAxis}
          />
          <Tooltip
            content={<CustomChartTooltip type="currency" />}
            {...chartTheme.tooltip}
          />
          <Legend
            verticalAlign="top"
            height={36}
            iconType="circle"
            wrapperStyle={{
              fontSize: '10px',
              textTransform: 'uppercase',
              fontWeight: 900,
              letterSpacing: '0.1em',
            }}
          />
          {eventKeys.map((key, idx) => (
            <Area
              key={key}
              type="monotone"
              dataKey={key}
              name={key}
              stackId="1"
              stroke={getColorForString(key)}
              strokeWidth={1}
              fill={`url(#color-${idx})`}
              fillOpacity={1}
            />
          ))}
        </ComposedChart>
      </ResponsiveContainer>
    </ChartCard>
  );
});

export default SalesTrendChart;
