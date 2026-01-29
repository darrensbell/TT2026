import React from 'react';
import { Printer, FileBarChart, Loader2 } from 'lucide-react';
import Header from '../../../components/Layout/Header';

interface Props {
  eventName: string; 
  venueName: string; 
  loadingPdf: boolean;
  onPrint: () => void;
  onOpenExport: () => void;
  firstPerfDate?: string | null;
  lastPerfDate?: string | null;
}

const EventHeader: React.FC<Props> = ({ 
  loadingPdf, 
  onPrint, 
  onOpenExport
}) => {
  
  const rightActions = (
    <div className="flex items-center gap-3">
       <button
        type="button"
        onClick={onOpenExport}
        disabled={loadingPdf}
        className="no-print flex items-center gap-2.5 px-4 py-2 text-[10px] font-black uppercase tracking-[0.2em] text-red-200 bg-red-600/10 border border-red-600/20 rounded-xl hover:bg-red-600/20 hover:border-red-600/40 transition-all shadow-lg shadow-red-900/10 cursor-pointer active:scale-95 disabled:opacity-50 disabled:cursor-wait"
        title="Access Intelligence Export Suite"
      >
        {loadingPdf ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <FileBarChart className="w-3.5 h-3.5" />
        )}
        <span className="hidden md:inline">PDF Suite</span>
      </button>

       <button
        type="button"
        onClick={onPrint}
        className="no-print flex items-center justify-center w-9 h-9 text-slate-400 bg-slate-800/50 border border-white/10 rounded-xl hover:bg-slate-800 hover:text-white transition-colors shadow-sm cursor-pointer active:scale-95"
        title="Print Screen"
      >
        <Printer className="w-4 h-4" />
      </button>
    </div>
  );

  return <Header rightActions={rightActions} />;
};

export default EventHeader;