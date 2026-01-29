import React, { useRef, useState, useEffect } from 'react';
import * as RRD from 'react-router-dom';
import { Last7DaysSales } from '../../../types';
import { formatCurrency } from '../../../utils/currency';
import GlassCard from '../../../components/UI/GlassCard';
import { useVirtual } from '../../../hooks/useVirtual';

const { Link } = RRD as any;

interface Props {
  data: Last7DaysSales[];
}

const RecentTransactionsTable: React.FC<Props> = ({ data }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerHeight, setContainerHeight] = useState(400);

  useEffect(() => {
    if (containerRef.current) {
      setContainerHeight(containerRef.current.clientHeight);
    }
  }, []);

  const ROW_HEIGHT = 36; // High density row height

  const { totalHeight, visibleItems, onScroll } = useVirtual({
    itemsCount: data.length,
    itemHeight: ROW_HEIGHT,
    containerHeight,
    overscan: 5,
  });

  return (
    <GlassCard className="h-full flex flex-col relative overflow-hidden p-0 min-h-[300px]">
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-800 bg-[#1A2033] flex justify-between items-center flex-none z-20">
        <h3 className="font-bold text-slate-200 text-xs uppercase tracking-wider flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
          Live Feed
        </h3>
        <span className="text-[10px] font-mono text-slate-500 bg-slate-900 px-2 py-0.5 rounded border border-white/5">
          {data.length} RECENT
        </span>
      </div>

      {/* Column Headers */}
      <div className="flex-none bg-slate-900/90 border-b border-slate-800 text-[9px] font-bold text-slate-500 uppercase tracking-wider grid grid-cols-12 px-4 py-2 font-mono">
        <div className="col-span-5">Event</div>
        <div className="col-span-3 text-right pr-2">Time</div>
        <div className="col-span-2 text-right">Qty</div>
        <div className="col-span-2 text-right">Value</div>
      </div>

      {/* Virtualized Body */}
      <div
        ref={containerRef}
        className="overflow-y-auto flex-1 relative bg-[#0B0F19]"
        onScroll={onScroll}
      >
        <div style={{ height: `${totalHeight}px`, position: 'relative' }}>
          {visibleItems.map(({ index, offsetTop }) => {
            const item = data[index];
            if (!item) return null;

            return (
              <div
                key={`${item.id}-${index}`}
                className="absolute left-0 right-0 grid grid-cols-12 px-4 items-center hover:bg-white/5 transition-colors border-b border-white/5 group text-xs font-mono"
                style={{ top: offsetTop, height: ROW_HEIGHT }}
              >
                <div className="col-span-5 truncate pr-2 font-medium text-slate-400 group-hover:text-indigo-400 transition-colors">
                  {item.event_name ? (
                    <Link to={`/event/${encodeURIComponent(item.event_name)}`}>
                      {item.event_name}
                    </Link>
                  ) : (
                    'Unknown'
                  )}
                </div>
                <div className="col-span-3 text-right pr-2 text-slate-600 text-[10px]">
                  {item.transaction_completed_date_time
                    ? new Date(
                        item.transaction_completed_date_time
                      ).toLocaleTimeString(undefined, {
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                    : '-'}
                </div>
                <div className="col-span-2 text-right text-slate-500">
                  {item.sold_tickets}
                </div>
                <div className="col-span-2 text-right font-bold text-emerald-500">
                  {formatCurrency(item.sold_gross_value)}
                </div>
              </div>
            );
          })}

          {data.length === 0 && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-600">
              <p className="text-xs font-mono">-- No transactions --</p>
            </div>
          )}
        </div>
      </div>
    </GlassCard>
  );
};

export default RecentTransactionsTable;
