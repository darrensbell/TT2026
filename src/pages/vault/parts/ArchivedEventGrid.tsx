import React, { useState, useMemo } from 'react';
import * as RRD from 'react-router-dom';
import {
  Search,
  MapPin,
  Calendar,
  ArrowRight,
  FileText,
  Layers,
} from 'lucide-react';
import { ShowDefinition } from '../../../types';
import GlassCard from '../../../components/UI/GlassCard';
import { formatNumber, formatCurrency } from '../../../utils/currency';

const { Link } = RRD as any;

interface Props {
  shows: ShowDefinition[];
  onViewAutopsy: (eventName: string) => void;
}

const ArchivedEventGrid: React.FC<Props> = ({ shows, onViewAutopsy }) => {
  const [search, setSearch] = useState('');

  // Group shows by event_name to prevent double cards (e.g. Matinee + Evening)
  const groupedShows = useMemo(() => {
    const map = new Map<
      string,
      ShowDefinition & {
        total_capacity: number;
        total_target: number;
        show_times: string[];
      }
    >();

    shows.forEach((s) => {
      const existing = map.get(s.event_name) || {
        ...s,
        total_capacity: 0,
        total_target: 0,
        show_times: [],
      };

      existing.total_capacity += Number(s.venue_total_capacity) || 0;
      existing.total_target += Number(s.revenue_target) || 0;

      if (!existing.show_times.includes(s.show_time)) {
        existing.show_times.push(s.show_time);
      }

      map.set(s.event_name, existing);
    });

    return Array.from(map.values()).sort((a, b) =>
      a.event_name.localeCompare(b.event_name)
    );
  }, [shows]);

  const filtered = groupedShows.filter(
    (s) =>
      s.event_name.toLowerCase().includes(search.toLowerCase()) ||
      s.venue_name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="relative max-w-md mb-6">
        <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
        <input
          type="text"
          placeholder="Search archives..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-slate-900 border border-white/10 rounded-xl py-2 pl-10 pr-4 text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-20 border-2 border-dashed border-slate-800 rounded-2xl">
          <p className="text-slate-500">
            No archived productions found matching your search.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filtered.map((show) => (
            <div key={show.event_name} className="relative group">
              <GlassCard
                hoverEffect
                className="group cursor-default h-full flex flex-col p-0 overflow-hidden"
              >
                <div className="p-5 flex-1 bg-gradient-to-b from-slate-900/50 to-transparent">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 bg-amber-500/10 rounded text-amber-500">
                        <Layers className="w-4 h-4" />
                      </div>
                      <h3
                        className="font-bold text-white group-hover:text-amber-400 transition-colors truncate max-w-[140px]"
                        title={show.event_name}
                      >
                        {show.event_name}
                      </h3>
                    </div>

                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        onViewAutopsy(show.event_name);
                      }}
                      className="flex items-center gap-1.5 bg-slate-800 hover:bg-indigo-600 text-slate-400 hover:text-white px-2 py-1.5 rounded-lg transition-all shadow-sm z-20 relative text-[10px] font-bold uppercase tracking-wide border border-white/5"
                      title="Run AI Autopsy"
                    >
                      <FileText className="w-3 h-3" />
                      Autopsy
                    </button>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-slate-500 mb-4 pl-1">
                    <MapPin className="w-3 h-3" /> {show.venue_name}
                  </div>

                  <div className="grid grid-cols-2 gap-4 border-t border-white/5 pt-4 mt-2">
                    <div>
                      <p className="text-[9px] text-slate-500 uppercase font-bold tracking-wider">
                        Total Capacity
                      </p>
                      <p className="text-sm font-mono text-slate-300">
                        {formatNumber(show.total_capacity)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[9px] text-slate-500 uppercase font-bold tracking-wider">
                        Total Target
                      </p>
                      <p className="text-sm font-mono text-emerald-500">
                        {formatCurrency(show.total_target)}
                      </p>
                    </div>
                  </div>
                </div>

                <Link
                  to={`/event/${encodeURIComponent(show.event_name)}`}
                  className="block mt-auto"
                >
                  <div className="px-5 py-3 bg-white/5 border-t border-white/5 flex justify-between items-center text-xs text-slate-400 hover:bg-amber-500/10 hover:text-amber-300 transition-colors">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      <span>
                        {show.show_times.length > 1
                          ? `${show.show_times.length} Shows`
                          : show.show_times[0]}
                      </span>
                    </div>
                    <span className="flex items-center gap-1 font-bold">
                      View Data <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </Link>
              </GlassCard>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ArchivedEventGrid;
