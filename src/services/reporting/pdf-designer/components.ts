import { jsPDF } from 'jspdf';
import { PDF_COLORS, LAYOUT } from './styles';
import { formatCurrency } from './utils';

/**
 * Draws a soft-bordered container for grouping related content.
 */
export const drawContentGroup = (
  doc: jsPDF,
  x: number,
  y: number,
  width: number,
  height: number
) => {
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
  doc.roundedRect(x, y, width, height, 2, 2, 'FD');
};

export const drawMetricCard = (
  doc: jsPDF,
  x: number,
  y: number,
  width: number,
  height: number,
  label: string,
  value: string,
  subText?: string,
  isHighlight: boolean = false
) => {
  const BORDER_COLOR = PDF_COLORS.BORDER;
  const BG_COLOR = isHighlight ? [238, 242, 255] : PDF_COLORS.BG;

  doc.setFillColor(BG_COLOR[0], BG_COLOR[1], BG_COLOR[2]);
  doc.setDrawColor(BORDER_COLOR[0], BORDER_COLOR[1], BORDER_COLOR[2]);
  doc.setLineWidth(0.1);
  doc.roundedRect(x, y, width, height, 1, 1, 'FD');

  const PAD_X = 3;

  doc.setFontSize(6.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(
    PDF_COLORS.TEXT_SECONDARY[0],
    PDF_COLORS.TEXT_SECONDARY[1],
    PDF_COLORS.TEXT_SECONDARY[2]
  );
  doc.text(label.toUpperCase(), x + PAD_X, y + 4.5);

  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(
    PDF_COLORS.TEXT_MAIN[0],
    PDF_COLORS.TEXT_MAIN[1],
    PDF_COLORS.TEXT_MAIN[2]
  );
  doc.text(value, x + PAD_X, y + 11);

  if (subText) {
    // FIX-007: Increased sub-label font size from 6 to 7.5
    doc.setFontSize(7.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(
      PDF_COLORS.TEXT_MUTED[0],
      PDF_COLORS.TEXT_MUTED[1],
      PDF_COLORS.TEXT_MUTED[2]
    );
    doc.text(subText, x + PAD_X, y + 16.5);
  }
};

export interface RichTextSegment {
  text: string;
  style?: 'bold' | 'normal';
  color?: [number, number, number];
}

export const drawRichParagraph = (
  doc: jsPDF,
  segments: RichTextSegment[],
  x: number,
  y: number,
  width: number,
  lineHeight: number = 4.5
): number => {
  let cursorX = x;
  let cursorY = y;
  const startX = x;
  doc.setFontSize(8.5);

  segments.forEach((seg) => {
    doc.setFont('helvetica', seg.style === 'bold' ? 'bold' : 'normal');
    doc.setTextColor(
      seg.color ? seg.color[0] : 15,
      seg.color ? seg.color[1] : 23,
      seg.color ? seg.color[2] : 42
    );

    const parts = seg.text.split(/(\s+)/);
    parts.forEach((part) => {
      if (!part) return;
      const partWidth = doc.getTextWidth(part);
      if (!/^\s+$/.test(part) && cursorX + partWidth > startX + width) {
        cursorX = startX;
        cursorY += lineHeight;
      }
      doc.text(part, cursorX, cursorY);
      cursorX += partWidth;
    });
  });

  return cursorY + lineHeight;
};

export const drawSectionTitle = (
  doc: jsPDF,
  x: number,
  y: number,
  title: string
) => {
  doc.setFillColor(
    PDF_COLORS.INDIGO[0],
    PDF_COLORS.INDIGO[1],
    PDF_COLORS.INDIGO[2]
  );
  doc.rect(x, y - 3, 1, 4, 'F');

  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(
    PDF_COLORS.TEXT_MAIN[0],
    PDF_COLORS.TEXT_MAIN[1],
    PDF_COLORS.TEXT_MAIN[2]
  );
  doc.text(title.toUpperCase(), x + 3, y);
};

export const drawSparkline = (
  doc: jsPDF,
  x: number,
  y: number,
  width: number,
  height: number,
  data: number[],
  color: [number, number, number] = PDF_COLORS.INDIGO
) => {
  if (data.length < 2) return;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const stepX = width / (data.length - 1);

  doc.setDrawColor(color[0], color[1], color[2]);
  doc.setLineWidth(0.2);

  const points: [number, number][] = data.map((val, i) => [
    x + i * stepX,
    y + height - ((val - min) / range) * height,
  ]);

  for (let i = 0; i < points.length - 1; i++) {
    doc.line(points[i][0], points[i][1], points[i + 1][0], points[i + 1][1]);
  }
};
