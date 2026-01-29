import {
  ZeroSalesShow,
  DataFreshness,
  ShowDefinition,
  SubtotalByDateEvent,
  ImportLog,
} from '../../../types';

export const processDataFreshness = (
  logs: ImportLog[],
  latestTransactionDate: string | null
): DataFreshness => {
  if (logs.length === 0) {
    return {
      lastImport: null,
      lastTransactionDate: null,
      minutesAgo: 999999,
      isStale: true,
    };
  }
  const last = new Date(logs[0].imported_at);
  const now = new Date();
  const diffMs = now.getTime() - last.getTime();
  const minutes = Math.floor(diffMs / 60000);

  return {
    lastImport: logs[0].imported_at,
    lastTransactionDate: latestTransactionDate, // Now strictly passed from sales table
    minutesAgo: minutes,
    isStale: minutes > 1440, // > 24 hours
  };
};

export const processZeroSalesWithSubtotals = (
  activeShows: ShowDefinition[],
  subtotals: SubtotalByDateEvent[]
): ZeroSalesShow[] => {
  if (!subtotals.length || !activeShows.length) return [];

  const sorted = [...subtotals].sort(
    (a, b) =>
      new Date(b.transaction_date || '').getTime() -
      new Date(a.transaction_date || '').getTime()
  );
  const latestSystemDate = sorted[0]?.transaction_date;

  if (!latestSystemDate) return [];

  const latestSales = sorted.filter(
    (s) =>
      s.transaction_date === latestSystemDate &&
      Number(s.total_tickets_sold) > 0
  );
  const eventsWithSales = new Set(latestSales.map((s) => s.event_name));

  const uniqueActiveShows = new Map<string, ShowDefinition>();
  activeShows.forEach((s) => uniqueActiveShows.set(s.event_name, s));

  const zeroSales: ZeroSalesShow[] = [];

  uniqueActiveShows.forEach((def, eventName) => {
    if (!eventsWithSales.has(eventName)) {
      zeroSales.push({
        eventName,
        venueName: def.venue_name || 'TBC',
        lastSaleDate: latestSystemDate,
      });
    }
  });

  return zeroSales;
};
