// I have read the Governance File
import React from 'react';
import {
  EventSummary,
  ShowDefinition,
  SubtotalByDateEvent,
} from '../../../types';
import GlassCard from '../../../components/UI/GlassCard';
import { formatCurrency, formatNumber } from '../../../utils/currency';
import * as RRD from 'react-router-dom';
import { Pin, MapPin, Printer } from 'lucide-react';
import { usePrint } from '../../../hooks/usePrint';

const { Link } = RRD as any;

interface Props {
  summary: EventSummary;
  showDef?: ShowDefinition;
  trendData: SubtotalByDateEvent[];
  onPin: () => void;
}

const EventCard: React.FC<Props> = ({ summary, showDef, onPin }) => {
  const { handlePrint } = usePrint(`QuickReport_${summary.event_name}`);

  const isPinned = showDef?.is_favorite;
  const targetRevenue = showDef?.revenue_target || 0;
  const actualRevenue = Number(summary.total_gross_value || 0);
  const percentToTarget =
    targetRevenue > 0 ? (actualRevenue / targetRevenue) * 100 : 0;

  return (
    <div
      className={`relative group ${isPinned ? 'order-first' : ''} animate-in fade-in slide-in-from-bottom-2 duration-500`}
    >
      <GlassCard
        hoverEffect
        className="h-full flex flex-col p-0 overflow-hidden"
      >
        <div className="p-3 flex-1 flex flex-col">
          {/* Ultra-Tight Header */}
          <div className="flex justify-between items-start mb-2">
            <div className="flex-1 min-w-0">
              <Link
                to={`/event/${encodeURIComponent(summary.event_name || '')}`}
              >
                <h3
                  className="text-lg font-black text-white hover:text-indigo-400 transition-colors truncate leading-none tracking-tighter"
                  title={summary.event_name || ''}
                >
                  {summary.event_name}
                </h3>
              </Link>
              <div className="flex items-center gap-1 mt-1 text-[8px] font-black text-slate-500 uppercase tracking-widest truncate">
                <MapPin className="w-2 h-2" />
                {showDef?.venue_name || 'Venue TBC'}
              </div>
            </div>
            <div className="flex items-center gap-0.5 ml-2">
              <button
                onClick={(e) => {
                  e.preventDefault();
                  handlePrint();
                }}
                className="p-1 text-slate-600 hover:text-white opacity-0 group-hover:opacity-100 transition-all"
              >
                <Printer className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={(e) => {
                  e.preventDefault();
                  onPin();
                }}
                className={`p-1 transition-colors ${isPinned ? 'text-indigo-400' : 'text-slate-700 hover:text-slate-300'}`}
              >
                <Pin
                  className={`w-3.5 h-3.5 ${isPinned ? 'fill-indigo-400' : ''}`}
                />
              </button>
            </div>
          </div>

          {/* Horizontal Hero Metrics - Highly Compressed Vertical */}
          <div className="flex items-end justify-between gap-4 mb-2">
            <div className="flex-1">
              <p className="text-[7px] text-slate-600 font-black uppercase tracking-widest leading-none mb-1">
                Gross
              </p>
              <p className="text-2xl font-black text-white tabular-nums leading-none tracking-tighter">
                {formatCurrency(actualRevenue)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[7px] text-slate-600 font-black uppercase tracking-widest leading-none mb-1">
                Volume
              </p>
              <p className="text-xl font-black text-slate-300 tabular-nums leading-none tracking-tighter">
                {formatNumber(summary.total_tickets_sold)}
              </p>
            </div>
          </div>

          {/* Target Progress Bar - Absolute Bottom Edge */}
          {targetRevenue > 0 && (
            <div className="mt-1">
              <div className="h-1 w-full bg-slate-800/50 rounded-full overflow-hidden relative">
                <div
                  className={`h-full rounded-full transition-all duration-1000 ${percentToTarget >= 100 ? 'bg-emerald-500' : 'bg-indigo-600'}`}
                  style={{ width: `${Math.min(percentToTarget, 100)}%` }}
                />
                <span className="absolute right-1 -top-0.5 text-[7px] font-black text-white/40 tabular-nums">
                  {Math.round(percentToTarget)}%
                </span>
              </div>
            </div>
          )}
        </div>
      </GlassCard>
    </div>
  );
};

export default EventCard;
