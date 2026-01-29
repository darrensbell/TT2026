import { jsPDF } from 'jspdf';
import { PDF_COLORS, LAYOUT } from '../styles';
import { drawSparkline, drawSectionTitle } from '../components';
import { EventDetailData } from '../../../../types';

export const drawVelocitySection = (
  doc: jsPDF,
  yPos: number,
  salesHistory: EventDetailData['salesHistory']
): number => {
  drawSectionTitle(doc, LAYOUT.MARGIN_X, yPos, 'Revenue Trend (Last 14 Days)');
  yPos += 5;

  // Get last 14 days of sales for sparkline
  const last14 = salesHistory
    .slice(-14)
    .map((d) => Number(d.total_gross_value || 0));

  // FIX-018: Using ROSE instead of BRAND_RED which does not exist
  drawSparkline(
    doc,
    LAYOUT.MARGIN_X,
    yPos + 6,
    LAYOUT.CONTENT_WIDTH,
    20,
    last14,
    PDF_COLORS.ROSE
  );

  return yPos + 30;
};

export const drawChannelSection = (
  doc: jsPDF,
  yPos: number,
  channels: EventDetailData['channels']
): number => {
  drawSectionTitle(
    doc,
    LAYOUT.MARGIN_X,
    yPos,
    'Channel Mix & Price Band Performance'
  );
  yPos += 5;

  const topChannels = channels.slice(0, 4);
  const totalChannelSales = topChannels.reduce((sum, c) => sum + c.value, 0);

  let currentX = LAYOUT.MARGIN_X;
  const barY = yPos + 10;

  doc.setFontSize(8);
  doc.setTextColor(
    PDF_COLORS.TEXT_SECONDARY[0],
    PDF_COLORS.TEXT_SECONDARY[1],
    PDF_COLORS.TEXT_SECONDARY[2]
  );
  doc.text('Channel Distribution:', LAYOUT.MARGIN_X, yPos + 5);

  topChannels.forEach((ch, idx) => {
    const pct = totalChannelSales > 0 ? ch.value / totalChannelSales : 0;
    const w = pct * LAYOUT.CONTENT_WIDTH;
    // FIX-019: Using existing theme colors EMERALD and INDIGO instead of ACCENT variants
    const color = idx % 2 === 0 ? PDF_COLORS.INDIGO : PDF_COLORS.EMERALD;

    // Draw segment
    doc.setFillColor(color[0], color[1], color[2]);
    doc.rect(currentX, barY, w, 6, 'F');

    // Label
    if (w > 15) {
      doc.setTextColor(255, 255, 255);
      doc.text(`${Math.round(pct * 100)}%`, currentX + 2, barY + 4);
    }

    // Legend below
    doc.setFillColor(color[0], color[1], color[2]);
    doc.circle(LAYOUT.MARGIN_X + idx * 40, barY + 12, 2, 'F');
    // FIX-020: Using TEXT_MAIN instead of TEXT_PRIMARY which does not exist
    doc.setTextColor(
      PDF_COLORS.TEXT_MAIN[0],
      PDF_COLORS.TEXT_MAIN[1],
      PDF_COLORS.TEXT_MAIN[2]
    );
    doc.text(
      ch.name.substring(0, 10),
      LAYOUT.MARGIN_X + idx * 40 + 4,
      barY + 13
    );

    currentX += w;
  });

  return barY + 20;
};
