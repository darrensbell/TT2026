// I have read the Governance File
import { jsPDF } from 'jspdf';
import { PDF_COLORS, LAYOUT } from '../styles';
import { formatDate } from '../utils';

export const drawHeader = (
  doc: jsPDF,
  eventName: string,
  venueName: string,
  reportDate: Date,
  firstPerfDate?: string | Date | null
): number => {
  const pageWidth = doc.internal.pageSize.width;

  // Top Strip Background
  doc.setFillColor(
    PDF_COLORS.TEXT_MAIN[0],
    PDF_COLORS.TEXT_MAIN[1],
    PDF_COLORS.TEXT_MAIN[2]
  );
  doc.rect(0, 0, pageWidth, 28, 'F');

  // Event Name
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  doc.text(eventName.toUpperCase(), LAYOUT.MARGIN_X, 14);

  // Venue & Date
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(200, 200, 200);
  const meta = `${venueName.toUpperCase()}  |  ${formatDate(reportDate).toUpperCase()}`;
  doc.text(meta, LAYOUT.MARGIN_X, 20);

  // Darren Bell Productions
  doc.setFontSize(8);
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(148, 163, 184); // Slate 400
  doc.text('DARREN BELL PRODUCTIONS', LAYOUT.MARGIN_X, 25);

  // THEATRE TRACK Branding (Top Right)
  const brandingX = pageWidth - LAYOUT.MARGIN_X;
  doc.setFontSize(14);

  // TRACK (Bold, Red)
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(220, 38, 38); // Brand Red
  doc.text('TRACK', brandingX, 14, { align: 'right' });
  const trackWidth = doc.getTextWidth('TRACK');

  // THEATRE (Thin/Normal, White)
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(255, 255, 255); // White
  doc.text('THEATRE ', brandingX - trackWidth, 14, { align: 'right' });

  // Days till show / Status (Below branding)
  if (firstPerfDate) {
    const d1 = new Date(reportDate);
    const d2 = new Date(firstPerfDate);

    if (!isNaN(d2.getTime())) {
      d1.setHours(0, 0, 0, 0);
      d2.setHours(0, 0, 0, 0);
      const diff = d2.getTime() - d1.getTime();
      const days = Math.ceil(diff / (1000 * 60 * 60 * 24));

      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(255, 255, 255);

      let statusText = '';
      if (days > 0) {
        statusText = `DAYS TILL SHOW: ${days}`;
      } else if (days === 0) {
        statusText = 'OPENING TODAY';
      } else {
        statusText = 'SHOW RUNNING';
      }

      doc.text(statusText, brandingX, 22, { align: 'right' });
    }
  }

  return 36; // Next Y Position
};
