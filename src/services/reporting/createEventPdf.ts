import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { EventDetailData } from '../../types';
import { formatCurrency, formatNumber } from '../../utils/currency';

export const createEventPdf = async (
  eventName: string,
  data: EventDetailData
) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.width;

  // -- BRANDING HEADER --
  doc.setFontSize(22);
  doc.setFont('helvetica', 'normal'); // THEATRE is slim (normal weight)
  doc.setTextColor(15, 23, 42);
  doc.text('THEATRE', 14, 20);

  const theatreWidth = doc.getTextWidth('THEATRE');
  doc.setFont('helvetica', 'bold'); // TRACK is bold
  doc.setTextColor(220, 38, 38);
  doc.text('TRACK', 14 + theatreWidth, 20);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text('Daily Performance Report', 14, 26);

  doc.setFontSize(16);
  doc.setTextColor(30, 41, 59);
  doc.text(eventName, 14, 38);

  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(
    `Generated on: ${new Date().toLocaleDateString()} at 09:00 AM`,
    14,
    44
  );

  doc.setDrawColor(15, 23, 42);
  doc.setLineWidth(0.5);
  doc.line(14, 48, pageWidth - 14, 48);

  let yPos = 60;

  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.text('Executive Summary', 14, yPos);
  yPos += 8;

  const summaryData = [
    ['Total Revenue', formatCurrency(data.summary.total_gross_value)],
    ['Paid Tickets Sold', formatNumber(data.summary.total_tickets_sold)],
    ['Comp Tickets', formatNumber(data.summary.total_comp_tickets)],
    ['Avg Ticket Price', formatCurrency(data.summary.average_ticket_price)],
  ];

  autoTable(doc, {
    startY: yPos,
    head: [['Metric', 'Cumulative Total']],
    body: summaryData,
    theme: 'grid',
    headStyles: {
      fillColor: [15, 23, 42],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    styles: {
      fontSize: 10,
      cellPadding: 4,
      textColor: [51, 65, 85],
    },
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 80 },
      1: { halign: 'right' },
    },
    margin: { left: 14, right: 120 },
  });

  yPos = (doc as any).lastAutoTable.finalY + 20;

  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text('Performance Breakdown', 14, yPos);
  yPos += 5;

  const showsBody = data.stats.map((s) => [
    s.show_time,
    formatNumber(s.total_sold),
    formatNumber(s.performance_count),
    `${s.occupancy_percent}%`,
    formatNumber(s.average_sold_per_show),
  ]);

  autoTable(doc, {
    startY: yPos,
    head: [['Show Time', 'Total Sold', 'Perfs', 'Occupancy', 'Avg Sold/Show']],
    body: showsBody,
    theme: 'striped',
    headStyles: { fillColor: [220, 38, 38] },
    columnStyles: {
      1: { halign: 'right' },
      2: { halign: 'right' },
      3: { halign: 'right' },
      4: { halign: 'right' },
    },
  });

  yPos = (doc as any).lastAutoTable.finalY + 20;

  doc.text('Recent Transactions (Latest 20)', 14, yPos);
  yPos += 5;

  const transactionsBody = data.recentTransactions
    .slice(0, 20)
    .map((t) => [
      t.transaction_date
        ? new Date(t.transaction_date).toLocaleDateString()
        : '-',
      t.show_time || '-',
      formatNumber(t.sold_tickets),
      formatCurrency(t.sold_gross_value),
    ]);

  autoTable(doc, {
    startY: yPos,
    head: [['Date', 'Show Time', 'Tickets', 'Gross Value']],
    body: transactionsBody,
    theme: 'striped',
    headStyles: { fillColor: [71, 85, 105] },
    columnStyles: {
      2: { halign: 'right' },
      3: { halign: 'right' },
    },
  });

  const pageCount = (doc as any).internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    const footerText = `Page ${i} of ${pageCount}`;
    const branding = 'THEATRETRACK Analytics';

    doc.text(footerText, pageWidth - 30, doc.internal.pageSize.height - 10);
    doc.text(branding, 14, doc.internal.pageSize.height - 10);
  }

  doc.save(`${eventName.replace(/[^a-z0-9]/gi, '_')}_Report.pdf`);
};
