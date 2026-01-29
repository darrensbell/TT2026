// I have read the Governance File
import { useState, useCallback } from 'react';
import { generateEventReport } from '../services/reporting/pdf-designer/generator';
import {
  generateDailyLedgerReport,
  generateDailyLedgerSection,
} from '../services/reporting/pdf-designer/dailyLedgerGenerator';
import { drawHeader } from '../services/reporting/pdf-designer/sections/header';
import { drawFooter } from '../services/reporting/pdf-designer/sections/footer';
import { EventDetailData } from '../types';

export type ReportType = 'executive' | 'ledger' | 'all';

export const useEventPdf = (
  eventName: string,
  data: EventDetailData | null,
  firstPerfDate?: string | null
) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const exportPdf = useCallback(
    async (type: ReportType, action: 'download' | 'share') => {
      if (!data) return;
      setLoading(true);
      setError(null);

      try {
        let doc;
        const safeName = eventName.replace(/[^a-z0-9]/gi, '_');
        const timestamp = new Date().toISOString().split('T')[0];
        let fileName = `${safeName}_Report_${timestamp}.pdf`;

        if (type === 'executive') {
          doc = await generateEventReport(eventName, data, firstPerfDate);
          fileName = `${safeName}_ExecutiveBrief_${timestamp}.pdf`;
        } else if (type === 'ledger') {
          doc = await generateDailyLedgerReport(eventName, data, firstPerfDate);
          fileName = `${safeName}_DailyLedger_${timestamp}.pdf`;
        } else {
          // Intelligence Pack: Executive + Ledger combined
          doc = await generateEventReport(eventName, data, firstPerfDate);
          doc.addPage();
          const startY = drawHeader(
            doc,
            eventName,
            data.shows[0]?.venue_name || 'PRODUCTION HUB',
            new Date(),
            firstPerfDate
          );
          generateDailyLedgerSection(doc, eventName, data, startY);
          drawFooter(doc);
          fileName = `${safeName}_IntelligencePack_${timestamp}.pdf`;
        }

        if (action === 'download') {
          doc.save(fileName);
        } else if (action === 'share') {
          const blob = doc.output('blob');
          const file = new File([blob], fileName, { type: 'application/pdf' });

          if (navigator.share && navigator.canShare({ files: [file] })) {
            await navigator.share({
              title: `Production Report: ${eventName}`,
              text: `Data export for ${eventName} (${type.toUpperCase()}).`,
              files: [file],
            });
          } else {
            doc.save(fileName);
            window.location.href = `mailto:?subject=${encodeURIComponent(`Report: ${eventName}`)}&body=${encodeURIComponent('Find attached report.')}`;
          }
        }
      } catch (err: any) {
        console.error('PDF Export Error:', err);
        if (err.name !== 'AbortError') {
          setError(err.message || 'Failed to export PDF');
        }
      } finally {
        setLoading(false);
      }
    },
    [eventName, data, firstPerfDate]
  );

  return { exportPdf, loadingPdf: loading, pdfError: error };
};
