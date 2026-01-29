
import React, { useState } from 'react';
import { Tag, CalendarDays } from 'lucide-react';
import { ShowMetadata } from '../../../types';
import { saveShowMetadata } from '../../../services/analytics/benchmarks';

interface Props {
  eventName: string;
  currentMeta: ShowMetadata | null;
  onSave: (meta: ShowMetadata) => void;
}

const MetadataPanel: React.FC<Props> = ({ eventName, currentMeta, onSave }) => {
  const [genre, setGenre] = useState<ShowMetadata['genre']>(currentMeta?.genre || 'Musical');
  const [scale, setScale] = useState<ShowMetadata['scale']>(currentMeta?.scale || 'Standard');
  const [openingDate, setOpeningDate] = useState<string>(currentMeta?.manual_opening_date || '');
  const [closingDate, setClosingDate] = useState<string>(currentMeta?.manual_closing_date || '');

  const handleSave = async () => {
    const meta: ShowMetadata = {
        event_name: decodeURIComponent(eventName),
        genre: genre,
        scale: scale,
        rating: 0,
        manual_opening_date: openingDate || null,
        manual_closing_date: closingDate || null
    };
    await saveShowMetadata(meta);
    onSave(meta);
  };

  return (
     <div className="bg-slate-900 border border-indigo-500/30 p-6 rounded-xl mt-6 animate-in fade-in slide-in-from-top-2 shadow-sm">
        <div className="flex items-start gap-3 mb-6">
           <Tag className="w-5 h-5 text-indigo-400 mt-1" />
           <div>
              <h3 className="text-white font-bold">Event Configuration</h3>
              <p className="text-sm text-slate-400">Set explicit dates to override sales-based detection and improve forecast accuracy.</p>
           </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
           <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Genre</label>
              <select 
                 value={genre} 
                 onChange={e => setGenre(e.target.value as ShowMetadata['genre'])}
                 className="w-full bg-slate-800 border border-white/10 rounded-lg px-3 py-2.5 text-white text-sm outline-none focus:ring-2 focus:ring-indigo-500"
              >
                 <option value="Musical">Musical</option>
                 <option value="Play">Play</option>
                 <option value="Comedy">Comedy</option>
                 <option value="Concert">Concert</option>
                 <option value="Family">Family</option>
                 <option value="Other">Other</option>
              </select>
           </div>
           
           <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Scale</label>
              <select 
                 value={scale} 
                 onChange={e => setScale(e.target.value as ShowMetadata['scale'])}
                 className="w-full bg-slate-800 border border-white/10 rounded-lg px-3 py-2.5 text-white text-sm outline-none focus:ring-2 focus:ring-indigo-500"
              >
                 <option value="Standard">Standard</option>
                 <option value="Blockbuster">Blockbuster</option>
                 <option value="Fringe">Fringe</option>
              </select>
           </div>

           <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2 flex items-center gap-1">
                 <CalendarDays className="w-3 h-3" /> First Performance
              </label>
              <input 
                 type="date"
                 value={openingDate}
                 onChange={e => setOpeningDate(e.target.value)}
                 className="w-full bg-slate-800 border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:ring-2 focus:ring-indigo-500 [color-scheme:dark]"
              />
           </div>

           <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2 flex items-center gap-1">
                 <CalendarDays className="w-3 h-3" /> Last Performance
              </label>
              <input 
                 type="date"
                 value={closingDate}
                 onChange={e => setClosingDate(e.target.value)}
                 className="w-full bg-slate-800 border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:ring-2 focus:ring-indigo-500 [color-scheme:dark]"
              />
           </div>
        </div>

        <div className="mt-6 flex justify-end">
           <button 
              onClick={handleSave}
              className="px-6 py-2.5 bg-indigo-600 text-white font-bold rounded-lg text-sm hover:bg-indigo-500 shadow-lg shadow-indigo-500/20 transition-all"
           >
              Save Configuration
           </button>
        </div>
     </div>
  );
};

export default MetadataPanel;
