import React from 'react';
import * as RRD from 'react-router-dom';
import { Clock, CornerDownRight } from 'lucide-react';
import { useRecentPage } from '../../hooks/useRecentPage';

const { Link } = RRD as any;

const RecentDock: React.FC = () => {
  const recents = useRecentPage();

  if (recents.length < 2) return null; // Don't show if only 1 (current) page

  return (
    <div className="mt-6 pt-6 border-t border-white/5 px-4">
      <div className="flex items-center gap-2 text-[10px] font-bold text-slate-600 uppercase tracking-widest mb-3 px-2">
        <Clock className="w-3 h-3" /> Recent
      </div>
      <div className="space-y-1">
        {recents.slice(1).map(
          (
            page // Skip first as it's likely current
          ) => (
            <Link
              key={page.path}
              to={page.path}
              className="group flex items-center gap-3 px-3 py-2 rounded-lg text-xs text-slate-400 hover:text-white hover:bg-white/5 transition-all"
            >
              <CornerDownRight className="w-3 h-3 text-slate-600 group-hover:text-indigo-400 transition-colors" />
              <span className="truncate">{page.label}</span>
            </Link>
          )
        )}
      </div>
    </div>
  );
};

export default RecentDock;
