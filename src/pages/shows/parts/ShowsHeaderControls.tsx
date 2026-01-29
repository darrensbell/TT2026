
import React from 'react';
import { Search, Plus } from 'lucide-react';

interface Props {
  searchTerm: string;
  onSearchChange: (val: string) => void;
  onAddNew: () => void;
}

const ShowsHeaderControls = ({ 
  searchTerm, 
  onSearchChange, 
  onAddNew 
}: Props) => {
  
  const CenterContent = (
     <div className="relative w-full max-w-md">
       <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
         <Search className="h-4 w-4 text-slate-500" />
       </div>
       <input 
         type="text" 
         placeholder="Search shows by name or venue..." 
         value={searchTerm}
         onChange={(e) => onSearchChange(e.target.value)}
         className="block w-full pl-10 pr-4 py-2 bg-slate-900/50 border border-white/10 rounded-xl text-sm text-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-slate-900 outline-none transition-all placeholder:text-slate-600 shadow-sm"
       />
     </div>
  );

  const RightActions = (
    <div className="flex items-center gap-3">
      <button 
        onClick={onAddNew}
        className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold rounded-lg shadow-lg shadow-indigo-500/20 transition-all cursor-pointer"
      >
        <Plus className="w-4 h-4" />
        <span className="hidden md:inline">Add Show</span>
      </button>
    </div>
  );

  return { CenterContent, RightActions };
};

export default ShowsHeaderControls;
