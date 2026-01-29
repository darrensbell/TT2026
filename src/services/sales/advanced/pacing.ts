import {
  WeeklyPacingMetric,
  SubtotalByDateEvent,
  ViewDailySalesStats,
} from '../../../types';

export const processWeeklyPacing = (
  trends: SubtotalByDateEvent[]
): WeeklyPacingMetric[] => {
  if (!trends || trends.length === 0) return [];

  // 1. Find the Absolute Latest Trading Date in the dataset
  // FIX: Anchor to the data's timeline, not the current real-world clock.
  const validTrends = trends.filter(
    (t) => t.transaction_date && !isNaN(new Date(t.transaction_date).getTime())
  );
  if (validTrends.length === 0) return [];

  const sorted = [...validTrends].sort(
    (a, b) =>
      new Date(b.transaction_date || '').getTime() -
      new Date(a.transaction_date || '').getTime()
  );

  const latestDateStr = sorted[0].transaction_date!;
  const latestDate = new Date(latestDateStr);
  latestDate.setHours(0, 0, 0, 0);

  // 2. Anchor to "Latest Data's Monday"
  const day = latestDate.getDay();
  // Adjust so 0 (Sunday) results in 6 days back, 1 (Monday) results in 0 back
  const diffToMonday = day === 0 ? 6 : day - 1;
  const thisWeekMon = new Date(latestDate);
  thisWeekMon.setDate(latestDate.getDate() - diffToMonday);
  thisWeekMon.setHours(0, 0, 0, 0);

  const prevWeekMon = new Date(thisWeekMon);
  prevWeekMon.setDate(thisWeekMon.getDate() - 7);

  const twoWeeksMon = new Date(thisWeekMon);
  twoWeeksMon.setDate(thisWeekMon.getDate() - 14);

  // 3. Initialize Buckets for each day Mon-Sun
  const current = new Array(7).fill(0);
  const previous = new Array(7).fill(0);
  const historical = new Array(7).fill(0);

  // 4. Populate Buckets using strict date offsets from relative anchors
  trends.forEach((row) => {
    if (!row.transaction_date) return;
    const rowDate = new Date(row.transaction_date);
    rowDate.setHours(0, 0, 0, 0);
    const val = Number(row.total_gross_value || 0);
    const time = rowDate.getTime();

    const getDayOffset = (anchor: Date) => {
      const diffDays = Math.floor(
        (time - anchor.getTime()) / (1000 * 3600 * 24)
      );
      return diffDays >= 0 && diffDays < 7 ? diffDays : -1;
    };

    const cIdx = getDayOffset(thisWeekMon);
    if (cIdx !== -1) current[cIdx] += val;

    const pIdx = getDayOffset(prevWeekMon);
    if (pIdx !== -1) previous[pIdx] += val;

    const hIdx = getDayOffset(twoWeeksMon);
    if (hIdx !== -1) historical[hIdx] += val;
  });

  // 5. Convert to Cumulative totals for plotting
  const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  let cSum = 0,
    pSum = 0,
    hSum = 0;

  return dayNames.map((name, i) => {
    cSum += current[i];
    pSum += previous[i];
    hSum += historical[i];

    return {
      dayIndex: i,
      dayName: name,
      // Only show "This Week" line up to the day index where we actually have data
      currentWeekCumulative: i <= diffToMonday ? cSum : null,
      previousWeekCumulative: pSum,
      twoWeeksAgoCumulative: hSum,
    };
  });
};

export const processSalesVelocity = (dailyStats: ViewDailySalesStats[]) => {
  if (!dailyStats?.length)
    return { todaySold: 0, avgDailySold: 0, velocityPercent: 0 };
  const latest = dailyStats[0];
  const last30 = dailyStats.slice(1, 31);
  const avg =
    last30.length > 0
      ? last30.reduce((a, b) => a + Number(b.daily_tickets), 0) / last30.length
      : 1;
  return {
    todaySold: Number(latest.daily_tickets),
    avgDailySold: Math.round(avg),
    velocityPercent:
      avg > 0 ? Math.round((Number(latest.daily_tickets) / avg) * 100) : 0,
  };
};

export const processTimeDeltas = (stats: any[]) =>
  stats.map((s) => ({
    time: s.show_time,
    revenue: Number(s.total_revenue),
    atp:
      Number(s.total_tickets) > 0
        ? Number(s.total_revenue) / Number(s.total_tickets)
        : 0,
    tickets: Number(s.total_tickets),
  }));

export const processCalendarHeatmap = (stats: any[]) =>
  stats.map((s) => ({
    date: s.transaction_date,
    value: Number(s.daily_revenue),
  }));
