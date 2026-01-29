import React from 'react';
import { MapPin, CalendarRange, Layers } from 'lucide-react';
import { formatShortDate } from '../../../utils/dateUtils';

interface Props {
  eventName: string;
  venueName: string;
  firstPerfDate?: string | null;
  lastPerfDate?: string | null;
}

const EventHero: React.FC<Props> = ({
  eventName,
  venueName,
  firstPerfDate,
  lastPerfDate,
}) => {
  const runDateString = firstPerfDate
    ? `${formatShortDate(firstPerfDate)} ${lastPerfDate ? `- ${formatShortDate(lastPerfDate)}` : '(Opening)'}`
    : 'Dates TBC';

  return (
    <div className="mb-8 animate-in fade-in slide-in-from-top-4 duration-500 border-b border-white/[0.03] pb-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-[10px] font-black text-red-600 uppercase tracking-[0.3em]">
            <Layers className="w-3 h-3" />
            Production Hub
          </div>
          <h1 className="text-4xl lg:text-5xl font-black text-white tracking-tighter">
            {eventName}
          </h1>
          <div className="flex items-center gap-4 text-xs font-bold text-slate-500 uppercase tracking-widest">
            <span className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-red-600" /> {venueName}
            </span>
            <span className="w-1 h-1 rounded-full bg-slate-800"></span>
            <span className="flex items-center gap-1.5">
              <CalendarRange className="w-3.5 h-3.5 text-red-600" />{' '}
              {runDateString}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="h-8 w-px bg-white/5 hidden md:block"></div>
          <div className="text-right">
            <p className="text-[9px] font-black text-slate-600 uppercase tracking-[0.2em]">
              Data Integrity
            </p>
            <div className="flex items-center gap-2 justify-end">
              <span className="text-xs font-bold text-slate-400">
                Live Sync
              </span>
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventHero;
