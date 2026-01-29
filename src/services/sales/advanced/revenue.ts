import {
  YieldScatterPoint,
  ParetoMetric,
  LostRevenueMetric,
  PriceBandEfficiencyPoint,
  EventSummary,
  ShowDefinition,
  PriceBandMetric,
} from '../../../types';

export const processYieldScatter = (
  summaries: EventSummary[],
  shows: ShowDefinition[]
): YieldScatterPoint[] => {
  return summaries
    .map((summary) => {
      const eventName = summary.event_name || 'Unknown';
      const relevantShows = shows.filter((s) => s.event_name === eventName);

      const totalAvailable = relevantShows.reduce(
        (acc, s) => acc + (s.ticket_qty_available || 0),
        0
      );
      const totalSold = Number(summary.total_tickets_sold || 0);

      const capacityFromShows = relevantShows.reduce(
        (acc, s) => acc + (s.venue_total_capacity || 0),
        0
      );

      const capacity =
        capacityFromShows > 0 ? capacityFromShows : totalSold + totalAvailable;

      const occupancy =
        capacity > 0 ? Math.round((totalSold / capacity) * 100) : 0;

      return {
        event_name: eventName,
        occupancy,
        atp: Math.round(Number(summary.average_ticket_price || 0)),
        revenue: Number(summary.total_gross_value || 0),
      };
    })
    .filter((p) => p.revenue > 0);
};

export const processPareto = (summaries: EventSummary[]): ParetoMetric[] => {
  const sorted = [...summaries].sort(
    (a, b) => (b.total_gross_value || 0) - (a.total_gross_value || 0)
  );
  const totalRevenue = sorted.reduce(
    (acc, s) => acc + (Number(s.total_gross_value) || 0),
    0
  );

  let runningRev = 0;

  return sorted
    .map((s, idx) => {
      runningRev += Number(s.total_gross_value || 0);
      return {
        eventName: s.event_name || 'Unknown',
        cumulativeRevenuePercent:
          totalRevenue > 0 ? (runningRev / totalRevenue) * 100 : 0,
        cumulativeEventsPercent: ((idx + 1) / sorted.length) * 100,
      };
    })
    .filter((_, idx) => idx < 20);
};

export const processLostRevenue = (
  summaries: EventSummary[],
  shows: ShowDefinition[]
): LostRevenueMetric[] => {
  return summaries
    .map((s) => {
      const sold = Number(s.total_tickets_sold || 0);
      const rev = Number(s.total_gross_value || 0);
      const atp = sold > 0 ? rev / sold : 0;

      const eventShows = shows.filter((def) => def.event_name === s.event_name);
      const totalCapacity = eventShows.reduce(
        (acc, def) => acc + (def.venue_total_capacity || 0),
        0
      );

      const unsold = Math.max(0, totalCapacity - sold);
      const unrealized = unsold * atp;

      const occupancy =
        totalCapacity > 0 ? Math.round((sold / totalCapacity) * 100) : 0;

      return {
        eventName: s.event_name || 'Unknown',
        unrealizedRevenue: Math.round(unrealized),
        occupancy,
        capacity: totalCapacity,
        sold,
      };
    })
    .filter((m) => m.unrealizedRevenue > 0)
    .sort((a, b) => b.unrealizedRevenue - a.unrealizedRevenue)
    .slice(0, 10);
};

export const processPriceBandEfficiency = (
  priceBands: PriceBandMetric[]
): PriceBandEfficiencyPoint[] => {
  return priceBands
    .map((pb) => ({
      name: pb.name,
      volume: Number(pb.tickets),
      revenue: Number(pb.revenue),
      yield:
        Number(pb.tickets) > 0 ? Number(pb.revenue) / Number(pb.tickets) : 0,
    }))
    .filter((p) => p.volume > 0 && p.yield > 0);
};
