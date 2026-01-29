
import React from 'react';
import { FileText } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface Props {
  markdown: string | null;
}

const CortexReport: React.FC<Props> = ({ markdown }) => {
  if (!markdown) return null;

  return (
    <div className="p-8 bg-slate-800/30 border-b border-white/5 animate-in fade-in slide-in-from-top-4">
       <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-2 mb-6 text-fuchsia-400 font-bold uppercase tracking-widest text-xs">
             <FileText className="w-4 h-4" /> Strategic Producer Brief
          </div>
          <div className="prose prose-invert prose-sm max-w-none text-slate-300">
             <ReactMarkdown>{markdown}</ReactMarkdown>
          </div>
       </div>
    </div>
  );
};

export default CortexReport;
