// I have read the Governance File
import { jsPDF } from 'jspdf';
import { EventDetailData, SubtotalByDateEvent } from '../../../types';
import { drawHeader } from './sections/header';
import { drawTextSummary } from './sections/summary';
import { drawKpiSection } from './sections/kpis';
import {
  drawDailyLog,
  drawWeeklySummary,
  drawBandLedger,
} from './sections/tables';
import { drawFooter } from './sections/footer';
import { drawSectionTitle, drawContentGroup } from './components';
import { LAYOUT } from './styles';

export const generateEventReport = async (
  eventName: string,
  data: EventDetailData,
  firstPerfDateStr?: string | null
): Promise<jsPDF> => {
  const doc = new jsPDF({ orientation: 'p', format: 'a4', unit: 'mm' });
  const reportDate = new Date();
  const history = data.salesHistory || [];
  const sorted = [...history].sort(
    (a, b) =>
      new Date(b.transaction_date || '').getTime() -
      new Date(a.transaction_date || '').getTime()
  );

  const yesterday = sorted[0] || {
    transaction_date: '',
    event_name: '',
    total_gross_value: 0,
    total_tickets_sold: 0,
  };
  const prevDay = sorted[1] || {
    transaction_date: '',
    event_name: '',
    total_gross_value: 0,
    total_tickets_sold: 0,
  };
  const last7 = sorted.slice(0, 7);
  const last7Rev = last7.reduce(
    (acc, h) => acc + Number(h.total_gross_value || 0),
    0
  );
  const prev7 = sorted.slice(7, 14);
  const prev7Rev = prev7.reduce(
    (acc, h) => acc + Number(h.total_gross_value || 0),
    0
  );

  const performanceDate = firstPerfDateStr ? new Date(firstPerfDateStr) : null;
  let daysToTarget = 0;
  if (performanceDate) {
    const diff = performanceDate.getTime() - reportDate.getTime();
    daysToTarget = Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  }

  const targetRev = data.shows.reduce(
    (acc, s) => acc + (Number(s.revenue_target) || 0),
    0
  );

  // 1. Header & Summary (Returns next Y)
  let yPos = drawHeader(
    doc,
    eventName,
    data.shows[0]?.venue_name || 'PRODUCTION HUB',
    reportDate,
    firstPerfDateStr
  );

  yPos = drawTextSummary(doc, yPos, {
    eventName,
    daysTillShow: daysToTarget,
    yesterdayRevenue: Number(yesterday.total_gross_value || 0),
    yesterdayTickets: Number(yesterday.total_tickets_sold || 0),
    totalGross: Number(data.summary?.total_gross_value || 0),
    targetRevenue: targetRev || 100000,
    yesterdayDiff:
      Number(yesterday.total_gross_value || 0) -
      Number(prevDay.total_gross_value || 0),
    weekRevenue: last7Rev,
    weekDiffVal: last7Rev - prev7Rev,
    firstPerfDate: performanceDate,
  });

  // 2. Dashboard KPIs (Returns next Y)
  yPos = drawKpiSection(doc, yPos, {
    summary: data.summary,
    yesterdayRevenue: Number(yesterday.total_gross_value || 0),
    yesterdayTickets: Number(yesterday.total_tickets_sold || 0),
    sevenDayRevenue: last7Rev,
    sevenDayTickets: last7.reduce(
      (acc, h) => acc + Number(h.total_tickets_sold || 0),
      0
    ),
    daysTillShow: daysToTarget,
    totalCapacity: data.shows.reduce(
      (acc, s) => acc + (Number(s.venue_total_capacity) || 0),
      0
    ),
    totalRevenueTarget: targetRev || 100000,
    yesterdayDiff:
      Number(yesterday.total_gross_value || 0) -
      Number(prevDay.total_gross_value || 0),
    productionCost: data.shows[0]?.production_cost || 0,
  });

  // 3. Trading Velocity Audit - FIX: Dynamic Height Calculation
  yPos += 2;
  drawSectionTitle(doc, LAYOUT.MARGIN_X, yPos, 'Trading Velocity Audit');
  yPos += 5;

  const tableWidth = (LAYOUT.CONTENT_WIDTH - LAYOUT.GUTTER * 2) / 2;
  const anchorDate = yesterday.transaction_date
    ? new Date(yesterday.transaction_date)
    : reportDate;

  // Draw Tables and capture their actual ending Y
  drawDailyLog(doc, LAYOUT.MARGIN_X, yPos, tableWidth, history, anchorDate);
  const dailyFinalY = (doc as any).lastAutoTable.finalY;

  drawWeeklySummary(
    doc,
    LAYOUT.MARGIN_X + tableWidth + LAYOUT.GUTTER * 2,
    yPos,
    tableWidth,
    history,
    anchorDate
  );
  const weeklyFinalY = (doc as any).lastAutoTable.finalY;

  // Set yPos to the furthest point down plus a small gap
  yPos = Math.max(dailyFinalY, weeklyFinalY) + LAYOUT.GUTTER + 4;

  // 4. Band Analysis Group
  drawSectionTitle(doc, LAYOUT.MARGIN_X, yPos, 'Inventory Yield Ledger');
  yPos += 5;

  drawBandLedger(
    doc,
    LAYOUT.MARGIN_X,
    yPos,
    LAYOUT.CONTENT_WIDTH,
    data.priceBands
  );

  // 5. Finalize
  drawFooter(doc);
  return doc;
};
