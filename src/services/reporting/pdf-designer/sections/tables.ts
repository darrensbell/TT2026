import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { PDF_COLORS } from '../styles';
import { formatCurrency, formatNumber, formatCurrency2DP } from '../utils';
import { SubtotalByDateEvent, PriceBandMetric } from '../../../../types';

const getHeatmapColor = (
  value: number,
  min: number,
  max: number
): [number, number, number] | null => {
  if (value === 0) return null;
  const range = max - min || 1;
  const normalized = Math.max(0, Math.min(1, (value - min) / range));
  // FIX: 10% Opacity tint for better readability
  const intensity = 0.1;
  const r = Math.round(255 - (255 - 79) * normalized * intensity);
  const g = Math.round(255 - (255 - 70) * normalized * intensity);
  const b = Math.round(255 - (255 - 229) * normalized * intensity);
  return [r, g, b];
};

const TABLE_STYLING: any = {
  theme: 'plain',
  styles: {
    fontSize: 7.0,
    cellPadding: 1.0,
    textColor: PDF_COLORS.TEXT_MAIN,
    lineColor: PDF_COLORS.BORDER,
    lineWidth: 0.05,
    font: 'helvetica',
  },
  headStyles: {
    fillColor: [241, 245, 249],
    textColor: PDF_COLORS.TEXT_SECONDARY,
    fontStyle: 'bold',
    halign: 'right',
    fontSize: 6.5,
  },
};

export const drawDailyLog = (
  doc: jsPDF,
  x: number,
  y: number,
  width: number,
  history: SubtotalByDateEvent[],
  anchorDate: Date
) => {
  const last7 = [...history]
    .sort(
      (a, b) =>
        new Date(b.transaction_date || '').getTime() -
        new Date(a.transaction_date || '').getTime()
    )
    .filter(
      (day) =>
        day.transaction_date &&
        new Date(day.transaction_date).getTime() <= anchorDate.getTime()
    )
    .slice(0, 7);

  const maxG = Math.max(...last7.map((r) => Number(r.total_gross_value || 0)));
  const minG = Math.min(...last7.map((r) => Number(r.total_gross_value || 0)));

  autoTable(doc, {
    ...TABLE_STYLING,
    startY: y,
    tableWidth: width,
    margin: { left: x },
    head: [['Date', 'Gross', 'Vol', 'ATP']],
    body: last7.map((r) => [
      new Date(r.transaction_date!).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
      }),
      formatCurrency(Number(r.total_gross_value)),
      formatNumber(Number(r.total_tickets_sold)),
      formatCurrency2DP(
        Number(r.total_tickets_sold) > 0
          ? Number(r.total_gross_value) / Number(r.total_tickets_sold)
          : 0
      ),
    ]),
    columnStyles: {
      0: { halign: 'left', fontStyle: 'bold', cellWidth: width * 0.3 },
      1: { halign: 'right', cellWidth: width * 0.25 },
      2: { halign: 'right', cellWidth: width * 0.2 },
      3: { halign: 'right', cellWidth: width * 0.25 },
    },
    didParseCell: (data) => {
      if (data.section === 'body' && data.column.index === 1) {
        const val = Number(last7[data.row.index].total_gross_value || 0);
        const color = getHeatmapColor(val, minG, maxG);
        if (color) data.cell.styles.fillColor = color;
      }
    },
  });
};

export const drawWeeklySummary = (
  doc: jsPDF,
  x: number,
  y: number,
  width: number,
  history: SubtotalByDateEvent[],
  anchorDate: Date
) => {
  const weeksMap = new Map<
    string,
    { gross: number; tix: number; time: number }
  >();
  history.forEach((day) => {
    if (
      !day.transaction_date ||
      new Date(day.transaction_date).getTime() > anchorDate.getTime()
    )
      return;
    const d = new Date(day.transaction_date);
    const diff = d.getDate() - d.getDay() + (d.getDay() === 0 ? -6 : 1);
    const mon = new Date(d.setDate(diff));
    mon.setHours(0, 0, 0, 0);
    const key = mon.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
    });
    const curr = weeksMap.get(key) || { gross: 0, tix: 0, time: mon.getTime() };
    curr.gross += Number(day.total_gross_value || 0);
    curr.tix += Number(day.total_tickets_sold || 0);
    weeksMap.set(key, curr);
  });

  const sorted = Array.from(weeksMap.entries())
    .map(([key, val]) => ({ key, ...val }))
    .sort((a, b) => b.time - a.time)
    .slice(0, 5);

  autoTable(doc, {
    ...TABLE_STYLING,
    startY: y,
    tableWidth: width,
    margin: { left: x },
    head: [['Week', 'Gross', 'Qty', 'ATP']],
    body: sorted.map((w) => [
      `WC ${w.key}`,
      formatCurrency(w.gross),
      formatNumber(w.tix),
      formatCurrency2DP(w.tix > 0 ? w.gross / w.tix : 0),
    ]),
    columnStyles: {
      0: { halign: 'left', fontStyle: 'bold', cellWidth: width * 0.3 },
      1: { halign: 'right', cellWidth: width * 0.25 },
      2: { halign: 'right', cellWidth: width * 0.2 },
      3: { halign: 'right', cellWidth: width * 0.25 },
    },
  });
};

export const drawBandLedger = (
  doc: jsPDF,
  x: number,
  y: number,
  width: number,
  bands: PriceBandMetric[]
) => {
  const sorted = [...bands].sort((a, b) => b.revenue - a.revenue);
  const maxR = sorted[0]?.revenue || 1;

  autoTable(doc, {
    ...TABLE_STYLING,
    startY: y,
    tableWidth: width,
    margin: { left: x },
    head: [['Pricing Tier', 'Tickets Sold', 'Total Revenue', 'Average Yield']],
    body: sorted.map((b) => [
      b.name,
      formatNumber(b.tickets),
      formatCurrency(b.revenue),
      formatCurrency2DP(b.tickets > 0 ? b.revenue / b.tickets : 0),
    ]),
    columnStyles: {
      0: { halign: 'left', fontStyle: 'bold', cellWidth: width * 0.4 },
      1: { halign: 'right', cellWidth: width * 0.2 },
      2: { halign: 'right', fontStyle: 'bold', cellWidth: width * 0.2 },
      3: { halign: 'right', cellWidth: width * 0.2 },
    },
    didParseCell: (data) => {
      if (data.section === 'body' && data.column.index === 2) {
        const color = getHeatmapColor(sorted[data.row.index].revenue, 0, maxR);
        if (color) data.cell.styles.fillColor = color;
      }
    },
  });
};
