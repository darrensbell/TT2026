import React from 'react';
import {
  BarChart,
  Bar,
  ResponsiveContainer,
  Tooltip,
  AreaChart,
  Area,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
} from 'recharts';
import { THEME_COLORS } from '../../../../utils/theme';
import { CortexPattern } from '../../../../ai/cortex/types';

interface Props {
  pattern: CortexPattern;
}

export const PatternVisualizer: React.FC<Props> = ({ pattern }) => {
  const data = pattern.pattern_data;
  if (!data) return null;

  // A. SEASONALITY HEATMAP (Bar Chart)
  if (pattern.pattern_code.includes('SEASON')) {
    const chartData = Object.entries(data).map(([k, v]) => ({
      name: new Date(0, parseInt(k)).toLocaleString('default', {
        month: 'short',
      }),
      value: Number(v),
    }));

    return (
      <div className="h-32 w-full mt-2">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <Bar
              dataKey="value"
              fill={THEME_COLORS.secondary}
              radius={[2, 2, 0, 0]}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#0f172a',
                borderColor: '#334155',
                fontSize: '10px',
              }}
              itemStyle={{ color: '#cbd5e1' }}
              cursor={{ fill: 'rgba(255,255,255,0.05)' }}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    );
  }

  // B. DAY-OF-WEEK RADAR
  if (pattern.pattern_code.includes('TIME_PREF')) {
    const chartData = Object.entries(data.distribution || {}).map(([k, v]) => ({
      subject: k,
      A: v,
    }));

    return (
      <div className="h-32 w-full mt-2">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart cx="50%" cy="50%" outerRadius="80%" data={chartData}>
            <PolarGrid stroke="#334155" />
            <PolarAngleAxis
              dataKey="subject"
              tick={{ fill: '#94a3b8', fontSize: 10 }}
            />
            <Radar
              name="Show Time"
              dataKey="A"
              stroke={THEME_COLORS.primary}
              fill={THEME_COLORS.primary}
              fillOpacity={0.4}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#0f172a',
                borderColor: '#334155',
                fontSize: '10px',
              }}
              itemStyle={{ color: '#cbd5e1' }}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    );
  }

  // C. LIFECYCLE CURVE (Area Chart)
  if (pattern.pattern_code === 'LIFE_13_CURVE' && data.shape) {
    const chartData = (data.shape as any[]).map((d) => ({
      name: d.bucket.split(' ')[0], // "90+"
      pct: d.pct * 100,
    }));

    return (
      <div className="h-32 w-full mt-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="colorCurve" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor={THEME_COLORS.accent}
                  stopOpacity={0.4}
                />
                <stop
                  offset="95%"
                  stopColor={THEME_COLORS.accent}
                  stopOpacity={0}
                />
              </linearGradient>
            </defs>
            <Tooltip
              contentStyle={{
                backgroundColor: '#0f172a',
                borderColor: '#334155',
                fontSize: '10px',
              }}
              itemStyle={{ color: '#cbd5e1' }}
            />
            <Area
              type="monotone"
              dataKey="pct"
              stroke={THEME_COLORS.accent}
              fillOpacity={1}
              fill="url(#colorCurve)"
            />
          </AreaChart>
        </ResponsiveContainer>
        <div className="flex justify-between text-[9px] text-slate-500 px-1">
          <span>Launch</span>
          <span>Show</span>
        </div>
      </div>
    );
  }

  // D. Standard Multipliers / Ratios / Values
  const numericKey = Object.keys(data).find((k) => typeof data[k] === 'number');

  if (numericKey) {
    const val = data[numericKey];
    const label = numericKey.replace(/_/g, ' ');
    return (
      <div className="mt-2 flex items-center justify-between bg-slate-900/50 p-2 rounded">
        <span className="text-[10px] text-slate-500 uppercase truncate pr-2">
          {label}
        </span>
        <span className="text-sm font-mono font-bold text-emerald-400">
          {typeof val === 'number' ? val.toFixed(2) : val}
          {label.includes('pct') || label.includes('rate') ? '%' : 'x'}
        </span>
      </div>
    );
  }

  // Fallback JSON View
  return (
    <div className="text-[9px] font-mono text-slate-500 mt-2 truncate bg-slate-950 p-1.5 rounded border border-white/5">
      {JSON.stringify(data).substring(0, 50)}
      {JSON.stringify(data).length > 50 ? '...' : ''}
    </div>
  );
};
