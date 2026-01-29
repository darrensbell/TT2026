import { jsPDF } from 'jspdf';
import { LAYOUT } from '../styles';
import { formatCurrency, formatNumber, formatCurrency2DP } from '../utils';
import { drawMetricCard, drawSectionTitle } from '../components';
import { EventDetailData } from '../../../../types';

interface KpiContext {
  summary: EventDetailData['summary'];
  yesterdayRevenue: number;
  yesterdayTickets: number;
  sevenDayRevenue: number;
  sevenDayTickets: number;
  daysTillShow: number;
  totalCapacity: number;
  totalRevenueTarget: number;
  yesterdayDiff: number;
  productionCost: number;
}

export const drawKpiSection = (
  doc: jsPDF,
  yPos: number,
  ctx: KpiContext
): number => {
  const CARD_HEIGHT = 20;

  drawSectionTitle(doc, LAYOUT.MARGIN_X, yPos, 'Performance Dashboard');
  yPos += 5;

  const gap = 3;
  const colWidth = (LAYOUT.CONTENT_WIDTH - 5 * gap) / 6;
  let curX = LAYOUT.MARGIN_X;

  const diffSign = ctx.yesterdayDiff >= 0 ? '+' : '';

  drawMetricCard(
    doc,
    curX,
    yPos,
    colWidth,
    CARD_HEIGHT,
    'Total Revenue',
    formatCurrency(Number(ctx.summary.total_gross_value)),
    'Cumulative Gross',
    true
  );
  curX += colWidth + gap;

  drawMetricCard(
    doc,
    curX,
    yPos,
    colWidth,
    CARD_HEIGHT,
    'Total Tickets',
    formatNumber(ctx.summary.total_tickets_sold),
    'Total Sold'
  );
  curX += colWidth + gap;

  drawMetricCard(
    doc,
    curX,
    yPos,
    colWidth,
    CARD_HEIGHT,
    'ATP',
    formatCurrency2DP(ctx.summary.average_ticket_price),
    'Life of Run Yield'
  );
  curX += colWidth + gap;

  drawMetricCard(
    doc,
    curX,
    yPos,
    colWidth,
    CARD_HEIGHT,
    'Rev Yesterday',
    formatCurrency(ctx.yesterdayRevenue),
    `Vs Prev: ${diffSign}${formatCurrency(ctx.yesterdayDiff)}`
  );
  curX += colWidth + gap;

  drawMetricCard(
    doc,
    curX,
    yPos,
    colWidth,
    CARD_HEIGHT,
    'Tix Yesterday',
    formatNumber(ctx.yesterdayTickets),
    'Volume'
  );
  curX += colWidth + gap;

  drawMetricCard(
    doc,
    curX,
    yPos,
    colWidth,
    CARD_HEIGHT,
    'Days To Go',
    `${ctx.daysTillShow}`,
    'Countdown'
  );

  return yPos + CARD_HEIGHT + 6;
};
