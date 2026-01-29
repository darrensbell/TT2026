// I have read the Governance File
import { EventDetailData } from '../../../types';

export const calculatePeriodStats = (
  history: EventDetailData['salesHistory'],
  endDate: Date,
  daysBack: number
) => {
  const startDate = new Date(endDate);
  startDate.setDate(startDate.getDate() - daysBack);
  startDate.setHours(0, 0, 0, 0);
  const endDateTime = endDate.getTime();
  const startDateTime = startDate.getTime();

  const periodRows = history.filter((d) => {
    if (!d.transaction_date) return false;
    const tDate = new Date(d.transaction_date);
    tDate.setHours(0, 0, 0, 0);
    const tTime = tDate.getTime();
    if (daysBack === 0) return tTime === endDateTime;
    return tTime > startDateTime && tTime <= endDateTime;
  });

  return {
    revenue: periodRows.reduce(
      (acc, c) => acc + Number(c.total_gross_value || 0),
      0
    ),
    tickets: periodRows.reduce(
      (acc, c) => acc + Number(c.total_tickets_sold || 0),
      0
    ),
  };
};

export const getLastTradingDate = (
  history: EventDetailData['salesHistory']
): Date => {
  if (!history || history.length === 0) return new Date();
  const sorted = [...history].sort(
    (a, b) =>
      new Date(b.transaction_date || '').getTime() -
      new Date(a.transaction_date || '').getTime()
  );
  const lastDateStr = sorted[0].transaction_date;
  if (!lastDateStr) return new Date();
  const d = new Date(lastDateStr);
  d.setHours(0, 0, 0, 0);
  return d;
};

/**
 * £100 RULE: Large amounts (>= £100) are truncated to whole pounds to save space.
 */
export const formatCurrency = (val: number | null): string => {
  if (val === null || val === undefined) return '£0';
  const decimals = Math.abs(val) >= 100 ? 0 : 2;
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(val);
};

export const formatCurrencyNoCents = (val: number | null): string => {
  if (val === null || val === undefined) return '£0';
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(val);
};

export const formatCurrency2DP = (val: number | null): string => {
  if (val === null || val === undefined) return '£0.00';
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(val);
};

export const formatNumber = (val: number | null): string => {
  if (val === null || val === undefined) return '0';
  return new Intl.NumberFormat('en-GB').format(val);
};

export const formatDate = (date: Date): string => {
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};
