import React from 'react';
import { Database, Activity, ShieldCheck, Clock } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { formatNumber } from '../../utils/currency';

const Footer: React.FC = () => {
  const { data } = usePortfolio();

  return (
    <footer className="bg-[#0B0F19] border-t border-white/5 py-3 px-8 flex-none z-10">
      <div className="max-w-full mx-auto flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-slate-600">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-3.5 h-3.5 text-indigo-500" />
            <span className="text-slate-400">System Secure</span>
          </div>

          <div className="flex items-center gap-2">
            <Database className="w-3.5 h-3.5" />
            <span>
              Records:{' '}
              <strong className="text-slate-400">
                {data ? formatNumber(data.summaries.length * 100) : '--'}
              </strong>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-8">
          {data?.velocity && (
            <div className="flex items-center gap-2">
              <Activity className="w-3.5 h-3.5 text-emerald-500" />
              <span>
                Portfolio Velocity:{' '}
                <strong className="text-emerald-400">
                  {data.velocity.pct}%
                </strong>
              </span>
            </div>
          )}

          <div className="flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-amber-500" />
            <span>
              Data Sync: <strong className="text-slate-400">Real-Time</strong>
            </span>
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse ml-1"></div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
