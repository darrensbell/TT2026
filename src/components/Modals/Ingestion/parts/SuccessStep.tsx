import React from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  XCircle,
  FileText,
  ExternalLink,
} from 'lucide-react';
import * as RRD from 'react-router-dom';
import { MissingShowDefinition } from '../../../../services/ingestion/uploadSalesCsv';

const { useNavigate } = RRD as any;

interface BatchResult {
  fileName: string;
  status: 'success' | 'error';
  message?: string;
  eventNames?: string[];
}

interface Props {
  batchResults: BatchResult[];
  missingDefinitions: MissingShowDefinition[];
  onClose: () => void;
  onStartOnboarding: () => void;
}

const SuccessStep: React.FC<Props> = ({
  batchResults,
  missingDefinitions,
  onClose,
  onStartOnboarding,
}) => {
  const navigate = useNavigate();
  const successCount = batchResults.filter(
    (r) => r.status === 'success'
  ).length;
  const failureCount = batchResults.filter((r) => r.status === 'error').length;
  const isSingle = batchResults.length === 1;

  // [Improvement 5] Identify first successful event for redirection
  const firstEvent = batchResults.find(
    (r) => r.status === 'success' && r.eventNames && r.eventNames.length > 0
  )?.eventNames?.[0];

  const handleJumpToEvent = () => {
    if (firstEvent) {
      navigate(`/event/${encodeURIComponent(firstEvent)}`);
      onClose();
    }
  };

  return (
    <div className="text-center py-2">
      <div
        className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3 ${failureCount > 0 && successCount === 0 ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}
      >
        {failureCount > 0 && successCount === 0 ? (
          <XCircle className="w-6 h-6" />
        ) : (
          <CheckCircle2 className="w-6 h-6" />
        )}
      </div>

      <p className="text-white font-bold text-lg">
        {isSingle
          ? batchResults[0].status === 'success'
            ? 'Import Complete'
            : 'Import Failed'
          : 'Batch Processing Complete'}
      </p>

      {isSingle ? (
        <p className="text-slate-400 mt-1 text-sm">
          {batchResults[0].message ||
            (batchResults[0].status === 'success'
              ? 'File imported successfully.'
              : 'An error occurred.')}
        </p>
      ) : (
        <div className="mt-4 bg-slate-900 border border-white/5 rounded-lg overflow-hidden max-h-40 overflow-y-auto">
          {batchResults.map((res, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between p-2 px-3 border-b border-white/5 last:border-0 text-left text-xs"
            >
              <div className="flex items-center gap-2 truncate pr-2">
                <FileText className="w-3 h-3 text-slate-500" />
                <span className="text-slate-300 truncate font-medium">
                  {res.fileName}
                </span>
              </div>
              <span
                className={`font-bold ${res.status === 'success' ? 'text-emerald-400' : 'text-red-500'}`}
              >
                {res.status === 'success' ? 'OK' : 'FAIL'}
              </span>
            </div>
          ))}
        </div>
      )}

      {missingDefinitions.length > 0 && (
        <div className="mt-6 p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl text-left">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-amber-200">
                Configuration Required
              </p>
              <p className="text-xs text-amber-200/60 mt-1">
                Detected{' '}
                <strong className="font-bold">
                  {missingDefinitions.length} new show definitions
                </strong>{' '}
                required to finalize report.
              </p>
            </div>
          </div>
          <button
            onClick={onStartOnboarding}
            className="mt-3 w-full py-2 bg-amber-600 hover:bg-amber-500 text-white text-sm font-bold rounded-lg shadow-sm transition-colors flex items-center justify-center gap-2"
          >
            Configure Now <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="flex flex-col gap-2 mt-6">
        {firstEvent && (
          <button
            onClick={handleJumpToEvent}
            className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-900/40"
          >
            <ExternalLink className="w-4 h-4" />
            Jump to {firstEvent}
          </button>
        )}

        <button
          onClick={onClose}
          className="w-full py-2.5 bg-slate-800 text-slate-300 font-bold rounded-lg hover:bg-slate-700 transition-colors"
        >
          {firstEvent ? 'Stay Here' : 'Close'}
        </button>
      </div>
    </div>
  );
};

export default SuccessStep;
