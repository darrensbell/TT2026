import React from 'react';
import { formatCurrency, formatNumber } from '../../../../utils/currency';
import { Files, AlertCircle } from 'lucide-react';

interface Props {
  previewData: any[];
  totalRows: number;
  fileCount: number;
  onCommit: () => void;
  onCancel: () => void;
}

const PreviewStep: React.FC<Props> = ({
  previewData,
  totalRows,
  fileCount,
  onCommit,
  onCancel,
}) => {
  return (
    <div className="animate-in fade-in slide-in-from-right-4">
      <h3 className="font-bold text-slate-200 mb-2 flex items-center gap-2">
        {fileCount > 1 ? <Files className="w-4 h-4 text-indigo-400" /> : null}
        Verify Import
      </h3>

      {fileCount > 1 ? (
        <div className="bg-indigo-500/10 border border-indigo-500/20 p-4 rounded-xl mb-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
            <div className="text-xs text-indigo-300 leading-relaxed">
              You are about to import{' '}
              <strong className="text-white">{fileCount} files</strong> in
              sequence. The preview below is a sample from the first file.
              Ensure all files in this batch share this exact structure.
            </div>
          </div>
        </div>
      ) : (
        <p className="text-xs text-slate-400 mb-4">
          Detected{' '}
          <strong className="text-white">{formatNumber(totalRows)}</strong>{' '}
          records in this file. Please verify the sample data below:
        </p>
      )}

      <div className="overflow-x-auto border border-white/10 rounded-lg mb-6">
        <table className="w-full text-[10px] text-left">
          <thead className="bg-slate-800 text-slate-400">
            <tr>
              <th className="p-2">Event</th>
              <th className="p-2">Date</th>
              <th className="p-2 text-right">Qty</th>
              <th className="p-2 text-right">Value</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 bg-slate-900">
            {previewData.slice(0, 5).map((row, idx) => (
              <tr key={idx}>
                <td className="p-2 truncate max-w-[100px] text-slate-300">
                  {row['Event Name'] || row.event_name}
                </td>
                <td className="p-2 text-slate-500">
                  {row['Transaction Completed Date Time'] ||
                    row.transaction_date}
                </td>
                <td className="p-2 text-right font-mono text-slate-300">
                  {row['Sold Tickets'] || row.sold_tickets}
                </td>
                <td className="p-2 text-right font-mono text-emerald-400">
                  {formatCurrency(
                    Number(row['Sold Gross Value'] || row.sold_gross_value)
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex gap-3">
        <button
          onClick={onCancel}
          className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-lg transition-colors text-sm"
        >
          Cancel
        </button>
        <button
          onClick={onCommit}
          className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg transition-colors text-sm shadow-lg shadow-emerald-900/20"
        >
          {fileCount > 1 ? `Import Batch (${fileCount})` : 'Confirm & Import'}
        </button>
      </div>
    </div>
  );
};

export default PreviewStep;
