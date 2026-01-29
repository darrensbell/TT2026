// I have read the Governance File
import React, { useState } from 'react';
import {
  Download,
  Share2,
  FileText,
  X,
  Check,
  FileBarChart,
  Table2,
  Layers,
  Loader2,
} from 'lucide-react';
import { ReportType } from '../../../hooks/useEventPdf';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onExport: (type: ReportType, action: 'download' | 'share') => void;
  loading: boolean;
}

const ExportOptionsModal: React.FC<Props> = ({
  isOpen,
  onClose,
  onExport,
  loading,
}) => {
  const [selectedType, setSelectedType] = useState<ReportType>('executive');

  if (!isOpen) return null;

  const reportTypes = [
    {
      id: 'executive' as ReportType,
      title: 'Executive Brief',
      desc: 'Summary of KPIs, pacing, and status.',
      icon: FileBarChart,
    },
    {
      id: 'ledger' as ReportType,
      title: 'Daily Ledger',
      desc: 'Day-by-day sales audit with movement deltas.',
      icon: Table2,
    },
    {
      id: 'all' as ReportType,
      title: 'Intelligence Pack',
      desc: 'Comprehensive multi-page report containing all data.',
      icon: Layers,
    },
  ];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-[#020617]/90 backdrop-blur-md transition-opacity"
        onClick={onClose}
      />

      <div className="relative bg-slate-900 border border-white/10 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-in fade-in zoom-in duration-200">
        <div className="bg-slate-950 px-8 py-6 border-b border-white/5 flex justify-between items-start">
          <div>
            <h3 className="text-xl font-black text-white uppercase tracking-tighter">
              Export Intelligence
            </h3>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">
              Select Report Configuration
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-500 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-8 space-y-4">
          <div className="grid grid-cols-1 gap-3">
            {reportTypes.map((report) => (
              <button
                key={report.id}
                onClick={() => setSelectedType(report.id)}
                className={`flex items-center gap-4 p-4 rounded-xl border transition-all text-left group
                      ${
                        selectedType === report.id
                          ? 'bg-red-600/10 border-red-600 shadow-[0_0_15px_#dc262620]'
                          : 'bg-white/[0.02] border-white/5 hover:border-white/20 hover:bg-white/[0.04]'
                      }
                    `}
              >
                <div
                  className={`p-3 rounded-lg transition-colors ${selectedType === report.id ? 'bg-red-600 text-white' : 'bg-slate-800 text-slate-500 group-hover:text-slate-300'}`}
                >
                  <report.icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p
                    className={`font-black uppercase tracking-widest text-[10px] ${selectedType === report.id ? 'text-red-500' : 'text-slate-500'}`}
                  >
                    Report Type
                  </p>
                  <p className="text-sm font-bold text-white leading-tight">
                    {report.title}
                  </p>
                  <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-1">
                    {report.desc}
                  </p>
                </div>
                {selectedType === report.id && (
                  <Check className="w-4 h-4 text-red-500" />
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-slate-950 px-8 py-6 border-t border-white/5 flex gap-3">
          <button
            onClick={() => onExport(selectedType, 'download')}
            disabled={loading}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-white hover:bg-slate-100 text-slate-900 font-black uppercase tracking-widest text-[10px] rounded-xl transition-all disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            Download
          </button>
          <button
            onClick={() => onExport(selectedType, 'share')}
            disabled={loading}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-black uppercase tracking-widest text-[10px] rounded-xl transition-all disabled:opacity-50 shadow-lg shadow-red-900/40"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Share2 className="w-4 h-4" />
            )}
            Share / Email
          </button>
        </div>
      </div>
    </div>
  );
};

export default ExportOptionsModal;
