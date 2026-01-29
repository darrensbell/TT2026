import React from 'react';
import { MapPin, Calendar, Edit2, Trash2, Archive } from 'lucide-react';
import { ShowDefinition } from '../../../types';
import { formatCurrency, formatNumber } from '../../../utils/currency';
import { formatShortDate } from '../../../utils/dateUtils';
import ArchiveGrid from './ArchiveGrid';

interface Props {
  shows: ShowDefinition[];
  error?: string | null;
  onUnarchive: (eventName: string) => void;
  onEdit: (show: ShowDefinition) => void;
  onDelete: (showId: string, name: string) => void;
  onArchive: (eventName: string) => void;
}

const ShowsTable: React.FC<Props> = ({
  shows,
  error,
  onUnarchive,
  onEdit,
  onDelete,
  onArchive,
}) => {
  // If showing archives, switch to Grid view (OPS-17)
  const isArchiveView = shows.some((s) => s.is_archived);

  if (isArchiveView) {
    return (
      <ArchiveGrid
        shows={shows}
        onUnarchive={onUnarchive}
        onDelete={onDelete}
      />
    );
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return (
    <div className="bg-slate-900/50 border border-white/5 rounded-2xl overflow-hidden shadow-xl max-h-[600px] flex flex-col transition-colors">
      <div className="overflow-auto flex-1">
        <table className="w-full text-left text-sm">
          {/* Sticky Header */}
          <thead className="sticky top-0 z-10 bg-slate-950/90 backdrop-blur-sm shadow-sm">
            <tr className="text-slate-500 border-b border-white/5 uppercase tracking-wider text-[10px] font-bold">
              <th className="px-6 py-4">Event Name</th>
              <th className="px-6 py-4">Venue</th>
              <th className="px-6 py-4">Show Time</th>
              <th className="px-6 py-4">Run Status</th>
              <th className="px-6 py-4 text-right">Target (£)</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {shows.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-6 py-12 text-center text-slate-500 italic"
                >
                  {error
                    ? 'Unable to display shows due to database error.'
                    : 'No shows found.'}
                </td>
              </tr>
            ) : (
              shows.map((show) => {
                // Check expiration status
                let isExpired = false;
                if (show.last_performance_date) {
                  const lastPerf = new Date(show.last_performance_date);
                  if (lastPerf < today) isExpired = true;
                }

                return (
                  <tr
                    key={show.show_id}
                    className={`group hover:bg-white/5 transition-colors ${show.is_archived ? 'opacity-70 grayscale' : ''}`}
                  >
                    <td className="px-6 py-4 font-bold text-white flex items-center gap-3">
                      <div
                        className={`w-1.5 h-1.5 rounded-full ${show.is_archived ? 'bg-slate-600' : 'bg-indigo-500'}`}
                      ></div>
                      {show.event_name}
                    </td>
                    <td className="px-6 py-4 text-slate-300 text-xs font-medium">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3 h-3 text-slate-500" />
                        {show.venue_name}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-300 text-xs font-medium">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3 h-3 text-slate-500" />
                        {show.show_time}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-300 font-mono text-xs">
                      {show.last_performance_date ? (
                        <div className="flex items-center gap-2">
                          <span
                            className={
                              isExpired
                                ? 'text-amber-500 font-bold'
                                : 'text-emerald-400'
                            }
                          >
                            {isExpired ? 'Ended' : 'Active'}
                          </span>
                          <span className="text-slate-500">
                            ({formatShortDate(show.last_performance_date)})
                          </span>
                        </div>
                      ) : (
                        <span className="text-slate-600">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-emerald-400 font-bold text-right font-mono">
                      {show.revenue_target
                        ? formatCurrency(show.revenue_target)
                        : '-'}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => onEdit(show)}
                          className="p-2 text-slate-400 hover:text-white hover:bg-indigo-500 rounded-lg transition-colors cursor-pointer"
                          title="Edit Show"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onArchive(show.event_name)}
                          className={`p-2 rounded-lg transition-colors cursor-pointer ${isExpired ? 'bg-amber-500 text-white hover:bg-amber-600 shadow-sm animate-pulse' : 'text-slate-400 hover:text-white hover:bg-amber-600'}`}
                          title={
                            isExpired
                              ? 'Run Ended - Archive Now'
                              : 'Archive Production'
                          }
                        >
                          <Archive className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() =>
                            onDelete(show.show_id, show.event_name)
                          }
                          className="p-2 text-slate-400 hover:text-white hover:bg-red-500 rounded-lg transition-colors cursor-pointer"
                          title="Delete Show"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ShowsTable;
