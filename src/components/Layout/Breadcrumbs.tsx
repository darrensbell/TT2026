import React from 'react';
import * as RRD from 'react-router-dom';
import { ChevronRight, Activity } from 'lucide-react';

const { useLocation, Link } = RRD as any;

const Breadcrumbs: React.FC = () => {
  const location = useLocation();
  const pathnames = location.pathname.split('/').filter((x: string) => x);

  const getLabel = (path: string) => {
    const decoded = decodeURIComponent(path);
    if (decoded === 'dashboard') return 'Portfolio Pulse';
    if (decoded === 'bands') return 'Bands Ledger';
    if (decoded === 'intelligence') return 'Intel Suite';
    if (decoded === 'inventory') return 'Commercial Registry';
    if (decoded === 'vault') return 'Archive Vault';
    if (decoded === 'event') return 'Production';
    return decoded;
  };

  return (
    <nav className="flex items-center gap-3 text-[9px] font-black uppercase tracking-[0.3em]">
      <Link
        to="/dashboard"
        className="text-slate-500 hover:text-indigo-400 transition-colors flex items-center gap-2"
      >
        <Activity className="w-3 h-3" />
        Systems
      </Link>

      {pathnames.map((val: string, idx: number) => {
        const url = `/${pathnames.slice(0, idx + 1).join('/')}`;
        const isLast = idx === pathnames.length - 1;
        const label = getLabel(val);

        return (
          <React.Fragment key={url}>
            <ChevronRight className="w-2.5 h-2.5 text-slate-800" />
            {isLast ? (
              <span className="text-white truncate max-w-[200px]">{label}</span>
            ) : (
              <Link
                to={url}
                className="text-slate-500 hover:text-indigo-400 transition-colors"
              >
                {label}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};

export default Breadcrumbs;
