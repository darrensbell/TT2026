import React from 'react';
import * as RRD from 'react-router-dom';
import { Search, ChevronDown } from 'lucide-react';

const { useNavigate } = RRD as any;

interface Props {
  events: string[];
}

const EventSelector: React.FC<Props> = ({ events }) => {
  const navigate = useNavigate();

  const handleSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const eventName = e.target.value;
    if (eventName) {
      navigate(`/event/${encodeURIComponent(eventName)}`);
    }
  };

  return (
    <div className="relative group no-print w-full">
      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
        <Search className="h-3.5 w-3.5 text-slate-500" />
      </div>
      <select
        onChange={handleSelect}
        className="block w-full pl-9 pr-8 py-2 bg-slate-800/50 border border-white/5 text-xs font-bold text-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none cursor-pointer hover:bg-slate-800 transition-colors appearance-none shadow-sm"
        defaultValue=""
      >
        <option value="" disabled className="bg-slate-900 text-slate-500">
          Jump to Event...
        </option>
        {events.map((evt, idx) => (
          <option
            key={`${evt}-${idx}`}
            value={evt}
            className="bg-slate-900 text-slate-200"
          >
            {evt}
          </option>
        ))}
      </select>
      <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
        <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
      </div>
    </div>
  );
};

export default EventSelector;
