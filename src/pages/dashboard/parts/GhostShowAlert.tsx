
import React from 'react';
import { Ghost, ArrowRight } from 'lucide-react';
import { MissingShowDefinition } from '../../../types';

interface Props {
  ghosts: MissingShowDefinition[];
  onFix: () => void;
}

const GhostShowAlert: React.FC<Props> = ({ ghosts, onFix }) => {
  if (!ghosts || ghosts.length === 0) return null;

  return (
    <div className="mb-6 p-4 bg-slate-900 border border-indigo-500/50 rounded-xl flex flex-col md:flex-row items-center justify-between gap-4 shadow-[0_0_20px_rgba(99,102,241,0.15)] animate-in fade-in slide-in-from-top-2">
       <div className="flex items-center gap-4">
          <div className="p-3 bg-indigo-500/20 rounded-full text-indigo-400">
             <Ghost className="w-6 h-6" />
          </div>
          <div>
             <h3 className="font-bold text-white text-sm">Unmapped "Ghost" Shows Detected</h3>
             <p className="text-xs text-slate-400">
                Found {ghosts.length} shows in sales data that are missing from your configuration registry.
             </p>
          </div>
       </div>
       
       <button 
          onClick={onFix}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg flex items-center gap-2 transition-all shadow-lg"
       >
          Map Shows Now <ArrowRight className="w-3 h-3" />
       </button>
    </div>
  );
};

export default GhostShowAlert;
