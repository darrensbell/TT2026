import { jsPDF } from 'jspdf';
import { LAYOUT, PDF_COLORS } from '../styles';
import { formatCurrencyNoCents, formatDate } from '../utils';
import { RichTextSegment, drawRichParagraph } from '../components';

interface SummaryContext {
  eventName: string;
  daysTillShow: number;
  yesterdayRevenue: number;
  yesterdayTickets: number;
  totalGross: number;
  targetRevenue: number;
  yesterdayDiff: number;
  weekRevenue: number;
  weekDiffVal: number;
  firstPerfDate?: Date | null;
}

export const drawTextSummary = (
  doc: jsPDF,
  yPos: number,
  ctx: SummaryContext
): number => {
  const potentialPct =
    ctx.targetRevenue > 0 ? (ctx.totalGross / ctx.targetRevenue) * 100 : 0;
  const remainingRev = Math.max(0, ctx.targetRevenue - ctx.totalGross);
  const dailyRunRate =
    ctx.daysTillShow > 0 ? remainingRev / ctx.daysTillShow : 0;

  const yestTrendText = ctx.yesterdayDiff >= 0 ? 'UP' : 'DOWN';
  const yestColor =
    ctx.yesterdayDiff >= 0 ? PDF_COLORS.EMERALD : PDF_COLORS.ROSE;

  const weekTrendText = ctx.weekDiffVal >= 0 ? 'UP' : 'DOWN';
  const weekColor = ctx.weekDiffVal >= 0 ? PDF_COLORS.EMERALD : PDF_COLORS.ROSE;

  const showDateStr = ctx.firstPerfDate ? formatDate(ctx.firstPerfDate) : 'TBC';

  const segments: RichTextSegment[] = [
    { text: 'There are ' },
    { text: `${ctx.daysTillShow}`, style: 'bold' },
    { text: ' days until the performance. Yesterday ' },
    { text: ` ${ctx.eventName} `, style: 'bold' }, // Added spaces to fix YesterdayRosie bug
    { text: ' sold ' },
    { text: `${ctx.yesterdayTickets}`, style: 'bold' },
    { text: ' tickets at a gross of ' },
    { text: formatCurrencyNoCents(ctx.yesterdayRevenue), style: 'bold' },
    { text: ' bringing the total box office to ' },
    { text: formatCurrencyNoCents(ctx.totalGross), style: 'bold' },
    { text: ' which is ' },
    { text: `${potentialPct.toFixed(2)}%`, style: 'bold' },
    { text: ' of potential. Sales yesterday were ' },
    { text: yestTrendText, color: yestColor, style: 'bold' },
    { text: ' on the day prior by ' },
    { text: formatCurrencyNoCents(Math.abs(ctx.yesterdayDiff)), style: 'bold' },
    { text: '. Sales for the last 7 days were ' },
    { text: formatCurrencyNoCents(ctx.weekRevenue), style: 'bold' },
    { text: ' which is ' },
    { text: weekTrendText, color: weekColor, style: 'bold' },
    { text: ' on the last 7 rolling days. To hit 100% we need to sell ' },
    { text: formatCurrencyNoCents(dailyRunRate), style: 'bold' },
    { text: ` per day until ${showDateStr}.` },
  ];

  const BOX_HEIGHT = 24; // Increased slightly for multi-line support
  const BOX_PADDING = 4;

  doc.setFillColor(
    PDF_COLORS.SOFT_BG[0],
    PDF_COLORS.SOFT_BG[1],
    PDF_COLORS.SOFT_BG[2]
  );
  doc.setDrawColor(
    PDF_COLORS.BORDER[0],
    PDF_COLORS.BORDER[1],
    PDF_COLORS.BORDER[2]
  );
  doc.setLineWidth(0.1);
  doc.rect(LAYOUT.MARGIN_X, yPos, LAYOUT.CONTENT_WIDTH, BOX_HEIGHT, 'FD');

  doc.setFillColor(
    PDF_COLORS.INDIGO[0],
    PDF_COLORS.INDIGO[1],
    PDF_COLORS.INDIGO[2]
  );
  doc.rect(LAYOUT.MARGIN_X, yPos, 1, BOX_HEIGHT, 'F');

  doc.setFontSize(7);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(100, 116, 139);
  doc.text('EXECUTIVE INTELLIGENCE', LAYOUT.MARGIN_X + BOX_PADDING, yPos + 5);

  drawRichParagraph(
    doc,
    segments,
    LAYOUT.MARGIN_X + BOX_PADDING,
    yPos + 10,
    LAYOUT.CONTENT_WIDTH - BOX_PADDING * 2
  );

  return yPos + BOX_HEIGHT + LAYOUT.GUTTER;
};
