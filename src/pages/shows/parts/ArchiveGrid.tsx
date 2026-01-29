
import React from 'react';
import { ShowDefinition } from '../../../types';
import GlassCard from '../../../components/UI/GlassCard';
import { formatCurrency, formatNumber } from '../../../utils/currency';
import { ArchiveRestore, Trash2, Calendar, Medal } from 'lucide-react';

interface Props {
  shows: ShowDefinition[];
  onUnarchive: (eventName: string) => void;
  onDelete: (showId: string, name: string) => void;
}

const ArchiveGrid: React.FC<Props> = ({ shows, onUnarchive, onDelete }) => {
  // Group by event name if multiple shows per event (e.g. Matinee/Evening)
  // For visual clarity in archive, we often want to see the Production level card.
  
  // This simplistic view just lists the definition rows. In a real app we'd join with sales summaries.
  // Since we don't have sales summary passed here directly, we render the definitions.

  if (shows.length === 0) {
     return (
        <div className="text-center py-20 text-slate-500 border-2 border-dashed border-slate-800 rounded-2xl">
           <p>No archived shows found.</p>
        </div>
     );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
       {shows.map(show => (
          <GlassCard key={show.show_id} className="p-0 overflow-hidden group">
             <div className="p-6 bg-slate-900/50">
                <div className="flex justify-between items-start mb-4">
                   <div className="p-3 bg-amber-500/10 rounded-full text-amber-500">
                      <Medal className="w-6 h-6" />
                   </div>
                   <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                         onClick={() => onUnarchive(show.event_name)}
                         className="p-2 bg-slate-800 hover:bg-emerald-600 hover:text-white text-slate-400 rounded-lg transition-colors"
                         title="Restore"
                      >
                         <ArchiveRestore className="w-4 h-4" />
                      </button>
                      <button 
                         onClick={() => onDelete(show.show_id, show.event_name)}
                         className="p-2 bg-slate-800 hover:bg-red-600 hover:text-white text-slate-400 rounded-lg transition-colors"
                         title="Delete Permanently"
                      >
                         <Trash2 className="w-4 h-4" />
                      </button>
                   </div>
                </div>
                
                <h3 className="text-lg font-bold text-white mb-1 truncate">{show.event_name}</h3>
                <p className="text-sm text-slate-500 mb-4">{show.venue_name}</p>
                
                <div className="flex items-center gap-2 text-xs text-slate-400 bg-slate-950 p-2 rounded border border-white/5">
                   <Calendar className="w-3 h-3" />
                   <span>{show.show_time}</span>
                </div>
             </div>
             
             <div className="px-6 py-4 bg-slate-950 border-t border-white/5 grid grid-cols-2 gap-4">
                <div>
                   <p className="text-[10px] uppercase text-slate-600 font-bold">Capacity</p>
                   <p className="text-sm font-mono text-slate-300">{formatNumber(show.venue_total_capacity)}</p>
                </div>
                <div className="text-right">
                   <p className="text-[10px] uppercase text-slate-600 font-bold">Target</p>
                   <p className="text-sm font-mono text-emerald-500">{formatCurrency(show.revenue_target)}</p>
                </div>
             </div>
          </GlassCard>
       ))}
    </div>
  );
};

export default ArchiveGrid;
