// I have read the Governance File
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { EventDetailData } from '../../../types';
import { PDF_COLORS, LAYOUT } from './styles';
import { drawHeader } from './sections/header';
import { formatCurrency, formatNumber, formatCurrency2DP } from './utils';

/**
 * DAILY SALES REPORT GENERATOR
 * High-density portrait audit reporting.
 * Includes Monday-Sunday sub-grouping, DoD movement, and cumulative totals.
 * WoW analysis is strictly reserved for weekly summary rows and uses like-for-like comparison.
 */
export const generateDailyLedgerSection = (
  doc: jsPDF,
  eventName: string,
  data: EventDetailData,
  startY: number
): number => {
  // 1. Sort existing records chronologically
  const rawHistory = [...(data.salesHistory || [])]
    .filter((row) => {
      if (!row.transaction_date) return false;
      const d = new Date(row.transaction_date);
      return !isNaN(d.getTime());
    })
    .sort(
      (a, b) =>
        new Date(a.transaction_date || '').getTime() -
        new Date(b.transaction_date || '').getTime()
    );

  if (rawHistory.length === 0) return startY;

  // 2. Fill gaps for missing dates
  const history: any[] = [];
  const minDate = new Date(rawHistory[0].transaction_date!);
  const maxDate = new Date(rawHistory[rawHistory.length - 1].transaction_date!);
  const dateMap = new Map(rawHistory.map((r) => [r.transaction_date, r]));

  const cursor = new Date(minDate);
  while (cursor <= maxDate) {
    const dStr = cursor.toISOString().split('T')[0];
    const existing = dateMap.get(dStr);
    if (existing) {
      history.push(existing);
    } else {
      history.push({
        transaction_date: dStr,
        total_tickets_sold: 0,
        total_gross_value: 0,
      });
    }
    cursor.setDate(cursor.getDate() + 1);
  }

  const rows: any[] = [];
  let currentWeekKey: string | null = null;
  let weekTickets = 0;
  let weekGross = 0;

  // WoW Like-for-Like accumulators
  let weekWoWMoveTickets = 0;
  let weekWoWMoveGross = 0;
  let weekPrevPeriodGross = 0;

  let runningTotalTickets = 0;
  let runningTotalGross = 0;

  const formatDateCustom = (date: Date): string => {
    const options: Intl.DateTimeFormatOptions = {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      year: '2-digit',
    };
    return date
      .toLocaleDateString('en-GB', options)
      .toUpperCase()
      .replace(/,/g, '');
  };

  const addWeekSummary = (dateKey: string) => {
    const d = new Date(dateKey);
    if (isNaN(d.getTime())) return;

    const avgAtp = weekTickets > 0 ? weekGross / weekTickets : 0;

    let wowPct = '-';
    if (weekPrevPeriodGross > 0) {
      const pct = (weekWoWMoveGross / weekPrevPeriodGross) * 100;
      wowPct = `${pct >= 0 ? '+' : ''}${pct.toFixed(1)}%`;
    }

    rows.push({
      type: 'summary',
      data: [
        `WEEK ENDING ${formatDateCustom(d)}`,
        '',
        formatNumber(weekTickets),
        formatCurrency(weekGross),
        formatCurrency2DP(avgAtp),
        `WoW: ${weekWoWMoveTickets >= 0 ? '+' : ''}${formatNumber(weekWoWMoveTickets)}`,
        `WoW: ${weekWoWMoveGross >= 0 ? '+' : ''}${formatCurrency(weekWoWMoveGross)}`,
        `WoW: ${wowPct}`,
        '', // Total Tickets col placeholder
        '', // Total Gross col placeholder
        '', // Total ATP col placeholder
      ],
    });

    // Reset accumulators
    weekTickets = 0;
    weekGross = 0;
    weekWoWMoveTickets = 0;
    weekWoWMoveGross = 0;
    weekPrevPeriodGross = 0;
  };

  history.forEach((row, idx) => {
    const d = new Date(row.transaction_date || '');
    const day = d.getDay();

    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    const mon = new Date(d.getTime());
    mon.setDate(diff);
    const weekKey = mon.toISOString().split('T')[0];

    if (currentWeekKey && currentWeekKey !== weekKey) {
      addWeekSummary(history[idx - 1].transaction_date || '');
    }

    currentWeekKey = weekKey;
    const currentTickets = Number(row.total_tickets_sold || 0);
    const currentGross = Number(row.total_gross_value || 0);
    const atp = currentTickets > 0 ? currentGross / currentTickets : 0;

    const prevDay = history[idx - 1];
    const prevWeekDay = history[idx - 7];

    const dTktDelta = prevDay
      ? currentTickets - Number(prevDay.total_tickets_sold || 0)
      : 0;
    const dGrossDelta = prevDay
      ? currentGross - Number(prevDay.total_gross_value || 0)
      : 0;

    // WoW daily movement (LFL)
    const wowTktDelta = prevWeekDay
      ? currentTickets - Number(prevWeekDay.total_tickets_sold || 0)
      : 0;
    const wowGrossDelta = prevWeekDay
      ? currentGross - Number(prevWeekDay.total_gross_value || 0)
      : 0;

    let dodPct = '-';
    if (prevDay && Number(prevDay.total_gross_value) > 0) {
      const pct = (dGrossDelta / Number(prevDay.total_gross_value)) * 100;
      dodPct = `${pct >= 0 ? '+' : ''}${pct.toFixed(1)}%`;
    }

    weekTickets += currentTickets;
    weekGross += currentGross;
    weekWoWMoveTickets += wowTktDelta;
    weekWoWMoveGross += wowGrossDelta;
    if (prevWeekDay)
      weekPrevPeriodGross += Number(prevWeekDay.total_gross_value || 0);

    runningTotalTickets += currentTickets;
    runningTotalGross += currentGross;
    const totalAtp =
      runningTotalTickets > 0 ? runningTotalGross / runningTotalTickets : 0;

    rows.push({
      type: 'daily',
      data: [
        eventName.toUpperCase(),
        row.transaction_date
          ? formatDateCustom(new Date(row.transaction_date))
          : '-',
        formatNumber(currentTickets),
        formatCurrency(currentGross),
        formatCurrency2DP(atp),
        `${dTktDelta >= 0 ? '+' : ''}${formatNumber(dTktDelta)}`,
        `${dGrossDelta >= 0 ? '+' : ''}${formatCurrency(dGrossDelta)}`,
        dodPct,
        formatNumber(runningTotalTickets),
        formatCurrency(runningTotalGross),
        formatCurrency2DP(totalAtp),
      ],
    });
  });

  if (history.length > 0) {
    addWeekSummary(history[history.length - 1].transaction_date || '');
  }

  const finalRows = rows.reverse();

  autoTable(doc, {
    startY: startY + 8,
    head: [
      [
        'Production',
        'Sales Date',
        'Sold',
        'Gross',
        'ATP',
        'Ticket Move',
        'Gross Move',
        'DoD %',
        'Total Tickets',
        'Total Gross',
        'Total ATP',
      ],
    ],
    body: finalRows.map((r) => r.data),
    theme: 'striped',
    styles: {
      fontSize: 5.2,
      cellPadding: 0.8,
      minCellHeight: 4,
      font: 'helvetica',
      textColor: [15, 23, 42],
      overflow: 'hidden',
      halign: 'center',
    },
    headStyles: {
      fillColor: [220, 38, 38],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 5.5,
      cellPadding: 1.5,
      halign: 'center',
    },
    alternateRowStyles: {
      fillColor: [225, 230, 235], // ~10% darker than default [245, 245, 245]
    },
    columnStyles: {
      0: { cellWidth: 26, halign: 'left' },
      1: { cellWidth: 22 },
      2: { cellWidth: 8 },
      3: { cellWidth: 14 },
      4: { cellWidth: 14 },
      5: { cellWidth: 16 },
      6: { cellWidth: 18 },
      7: { cellWidth: 14 },
      8: { cellWidth: 16, fontStyle: 'bold' },
      9: { cellWidth: 20, fontStyle: 'bold' },
      10: { cellWidth: 18, fontStyle: 'bold' },
    },
    didParseCell: (data) => {
      const rowSource = finalRows[data.row.index];
      if (!rowSource) return;

      // Vertical bar styling for cumulative columns (Indices 8, 9, 10)
      if (
        data.section === 'body' &&
        (data.column.index === 8 ||
          data.column.index === 9 ||
          data.column.index === 10)
      ) {
        data.cell.styles.fillColor = [203, 213, 225];
        data.cell.styles.textColor = [15, 23, 42];
      }

      if (rowSource.type === 'summary') {
        data.cell.styles.fontStyle = 'bold';
        data.cell.styles.fillColor = [111, 122, 138]; // ~25% darker than previous [148, 163, 184]
        data.cell.styles.textColor = [255, 255, 255];
        if (data.column.index === 0) data.cell.styles.halign = 'left';
      }

      if (
        rowSource.type === 'daily' &&
        data.section === 'body' &&
        [5, 6, 7].includes(data.column.index)
      ) {
        const val = String(data.cell.raw || '');
        if (val.includes('+') && !['+0', '+£0', '+0.0%'].includes(val)) {
          data.cell.styles.textColor = [16, 185, 129];
        } else if (val.includes('-')) {
          data.cell.styles.textColor = [239, 68, 68];
        }
      }
    },
  });

  return (doc as any).lastAutoTable?.finalY || startY + 10;
};

export const generateDailyLedgerReport = async (
  eventName: string,
  data: EventDetailData,
  firstPerfDate?: string | null
): Promise<jsPDF> => {
  const doc = new jsPDF({ orientation: 'p', format: 'a4', unit: 'mm' });
  const reportDate = new Date();

  // Prioritize the performance-specific date over the legacy fallback.
  // Never use on_sale_date for the countdown as it leads to "SHOW RUNNING" false positives.
  const detectedPerfDate = firstPerfDate || data.firstPerformanceDate;

  let yPos = drawHeader(
    doc,
    eventName,
    data.shows[0]?.venue_name || 'PRODUCTION HUB',
    reportDate,
    detectedPerfDate
  );

  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(
    PDF_COLORS.TEXT_MAIN[0],
    PDF_COLORS.TEXT_MAIN[1],
    PDF_COLORS.TEXT_MAIN[2]
  );
  doc.text('DAILY SALES REPORT', LAYOUT.MARGIN_X, yPos + 4);

  generateDailyLedgerSection(doc, eventName, data, yPos + 4);

  return doc;
};
