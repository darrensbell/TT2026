import React from 'react';
import { AlertOctagon, RefreshCw } from 'lucide-react';
import GlassCard from '../../../components/UI/GlassCard';
import { ZeroSalesShow } from '../../../types';
import * as RRD from 'react-router-dom';

const { Link } = RRD as any;

interface Props {
  data: ZeroSalesShow[];
}

const ZeroSalesAlert: React.FC<Props> = ({ data }) => {
  // If no zero sales, we can hide or show "All Good"
  if (!data || data.length === 0) return null;

  return (
    <GlassCard className="p-0 overflow-hidden border-rose-900/30" status="bad">
      <div className="px-5 py-3 bg-rose-950/30 border-b border-rose-900/20 flex items-center justify-between">
        <div className="flex items-center gap-2 text-rose-400 text-xs font-bold uppercase tracking-widest">
          <AlertOctagon className="w-4 h-4" />
          Zero Sales Alert (Yesterday)
        </div>
        <span className="bg-rose-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
          {data.length} Shows
        </span>
      </div>
      <div className="max-h-48 overflow-y-auto">
        {data.map((show, idx) => (
          <div
            key={idx}
            className="p-3 border-b border-white/5 flex justify-between items-center hover:bg-white/5 transition-colors"
          >
            <div>
              <Link
                to={`/event/${encodeURIComponent(show.eventName)}`}
                className="text-sm font-bold text-slate-200 hover:text-white block"
              >
                {show.eventName}
              </Link>
              <span className="text-[10px] text-slate-500">
                {show.venueName}
              </span>
            </div>
            <div className="text-[10px] text-slate-600 bg-slate-900 px-2 py-1 rounded border border-white/5">
              No Movement
            </div>
          </div>
        ))}
      </div>
    </GlassCard>
  );
};

export default ZeroSalesAlert;
