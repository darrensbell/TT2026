import { jsPDF } from 'jspdf';
import { PDF_COLORS } from '../styles';
import { formatCurrency } from '../utils';
import { CumulativeMetric } from '../../../../types';

export const drawPacingChart = (
  doc: jsPDF,
  x: number,
  y: number,
  width: number,
  height: number,
  data: CumulativeMetric[],
  target: number
) => {
  if (!data || data.length === 0) return;

  const padding = 10;
  const graphX = x + 15; // Space for Y axis
  const graphY = y;
  const graphW = width - 15;
  const graphH = height - 10; // Space for X axis

  // 1. Calculate Bounds
  const maxRev =
    Math.max(target, ...data.map((d) => d.cumulativeRevenue)) * 1.1; // 10% headroom

  const minTime = new Date(data[0].date).getTime();
  const maxTime = new Date(data[data.length - 1].date).getTime();
  const timeRange = maxTime - minTime;

  // 2. Draw Axes
  doc.setDrawColor(
    PDF_COLORS.BORDER[0],
    PDF_COLORS.BORDER[1],
    PDF_COLORS.BORDER[2]
  );
  doc.setLineWidth(0.1);

  // Y Axis Line
  doc.line(graphX, graphY, graphX, graphY + graphH);
  // X Axis Line
  doc.line(graphX, graphY + graphH, graphX + graphW, graphY + graphH);

  // 3. Y Axis Labels & Grid
  doc.setFontSize(6);
  doc.setTextColor(
    PDF_COLORS.TEXT_SECONDARY[0],
    PDF_COLORS.TEXT_SECONDARY[1],
    PDF_COLORS.TEXT_SECONDARY[2]
  );

  const steps = 5;
  for (let i = 0; i <= steps; i++) {
    const val = (maxRev / steps) * i;
    const yPos = graphY + graphH - (val / maxRev) * graphH;

    // Grid
    doc.setDrawColor(240, 240, 240);
    doc.line(graphX, yPos, graphX + graphW, yPos);

    // Label
    doc.text(formatCurrency(val), graphX - 2, yPos + 1, { align: 'right' });
  }

  // 4. Plot Cumulative Line
  const points: [number, number][] = data.map((d) => {
    const t = new Date(d.date).getTime();
    // Safety check for single point
    const xRatio = timeRange > 0 ? (t - minTime) / timeRange : 0.5;
    const xPos = graphX + xRatio * graphW;
    const yPos = graphY + graphH - (d.cumulativeRevenue / maxRev) * graphH;
    return [xPos, yPos];
  });

  doc.setDrawColor(
    PDF_COLORS.INDIGO[0],
    PDF_COLORS.INDIGO[1],
    PDF_COLORS.INDIGO[2]
  );
  doc.setLineWidth(0.5);

  for (let i = 0; i < points.length - 1; i++) {
    doc.line(points[i][0], points[i][1], points[i + 1][0], points[i + 1][1]);
  }

  // 5. Target Line (Dotted)
  if (target > 0) {
    const targetY = graphY + graphH - (target / maxRev) * graphH;
    doc.setDrawColor(
      PDF_COLORS.EMERALD[0],
      PDF_COLORS.EMERALD[1],
      PDF_COLORS.EMERALD[2]
    );
    doc.setLineWidth(0.3);

    // Draw dashed line manually
    const dashLen = 2;
    for (let i = graphX; i < graphX + graphW; i += dashLen * 2) {
      doc.line(i, targetY, Math.min(i + dashLen, graphX + graphW), targetY);
    }

    doc.setFontSize(7);
    doc.setTextColor(
      PDF_COLORS.EMERALD[0],
      PDF_COLORS.EMERALD[1],
      PDF_COLORS.EMERALD[2]
    );
    doc.text('BUDGET', graphX + graphW - 2, targetY - 2, { align: 'right' });
  }
};

// Deprecated placeholder to satisfy old imports if any
export const drawChartSection = () => 0;
