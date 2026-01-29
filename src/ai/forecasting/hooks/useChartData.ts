import { useMemo, useState } from 'react';
import { ForecastPoint } from '../types';

export type Granularity = 'day' | 'week' | 'month';

export const useChartData = (data: ForecastPoint[]) => {
  const [granularity, setGranularity] = useState<Granularity>('day');

  const aggregatedData = useMemo(() => {
    // 1. Ensure base data has cumulative actuals computed if missing
    let runActual = 0;
    const dataWithCumulatives = data.map((pt) => {
      if (pt.actual_daily !== null) runActual += pt.actual_daily;
      // If pt already has cumulative_actual (from expertModel), use it, otherwise use running calc
      const cumul =
        pt.cumulative_actual !== null
          ? pt.cumulative_actual
          : pt.actual_daily !== null
            ? runActual
            : null;
      return { ...pt, cumulative_actual: cumul };
    });

    if (granularity === 'day') return dataWithCumulatives;

    const map = new Map<string, any>();

    dataWithCumulatives.forEach((pt) => {
      const d = new Date(pt.date);
      let key = pt.date;

      if (granularity === 'week') {
        const day = d.getDay();
        const diff = d.getDate() - day + (day === 0 ? -6 : 1);
        const weekStart = new Date(d.setDate(diff));
        key = weekStart.toISOString().split('T')[0];
      } else if (granularity === 'month') {
        key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;
      }

      const current = map.get(key) || {
        date: key,
        actual_daily: 0,
        target_daily: 0,
        ai_daily: 0,
        count: 0,
        note: '',
        // Cumulative fields: We want the LAST value in the bucket
        cumulative_target: null,
        cumulative_ai: null,
        cumulative_actual: null,
        mc_p10: null,
        mc_p50: null,
        mc_p90: null,
      };

      // Sum Daily Values
      current.actual_daily += pt.actual_daily || 0;
      current.target_daily += pt.target_daily || 0;
      current.ai_daily += pt.ai_daily || 0;
      current.count += 1;

      // Take Last Known Value for Cumulatives
      if (pt.cumulative_target !== null)
        current.cumulative_target = pt.cumulative_target;
      if (pt.cumulative_ai !== null) current.cumulative_ai = pt.cumulative_ai;
      if (pt.cumulative_actual !== null)
        current.cumulative_actual = pt.cumulative_actual;

      // Take Last Known Value for MC Percentiles (Simulations are cumulative)
      if (pt.mc_p10 !== null && pt.mc_p10 !== undefined)
        current.mc_p10 = pt.mc_p10;
      if (pt.mc_p50 !== null && pt.mc_p50 !== undefined)
        current.mc_p50 = pt.mc_p50;
      if (pt.mc_p90 !== null && pt.mc_p90 !== undefined)
        current.mc_p90 = pt.mc_p90;

      if (pt.note && !current.note) current.note = pt.note;

      map.set(key, current);
    });

    return Array.from(map.values()).sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );
  }, [data, granularity]);

  // Process data for Log Scale (Plotting values > 0)
  const safeData = useMemo(() => {
    return aggregatedData.map((pt) => ({
      ...pt,
      plot_actual: pt.actual_daily > 0 ? Math.max(1, pt.actual_daily) : null,
      plot_target: pt.target_daily > 0 ? Math.max(1, pt.target_daily) : null,
      plot_ai: pt.ai_daily > 0 ? Math.max(1, pt.ai_daily) : null,
    }));
  }, [aggregatedData]);

  return {
    granularity,
    setGranularity,
    safeData,
  };
};
