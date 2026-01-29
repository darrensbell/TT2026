// I have read the Governance File
import React, { useState } from 'react';
import * as RRD from 'react-router-dom';
import {
  LayoutDashboard,
  Layers,
  History,
  Database,
  LineChart,
  Target,
} from 'lucide-react';
import IngestionModal from '../Modals/IngestionModal';
import SystemStatusTray from './SystemStatusTray';

const { NavLink } = RRD as any;

const Sidebar: React.FC = () => {
  const [isIngestOpen, setIsIngestOpen] = useState(false);

  return (
    <aside className="w-64 h-screen flex flex-col shrink-0 z-50 overflow-hidden font-sans bg-[#020617] border-r border-white/5">
      <div className="p-6 flex-1 flex flex-col">
        <div className="flex items-center gap-2 mb-8">
          <span className="text-xl tracking-tighter text-white uppercase">
            <span className="font-light">THEATRE</span>
            <span className="font-black text-red-600">TRACK</span>
          </span>
        </div>

        <button
          onClick={() => setIsIngestOpen(true)}
          className="w-full flex items-center justify-center gap-2 py-3 mb-8 bg-red-600 hover:bg-red-700 text-white text-[11px] font-black uppercase tracking-[0.2em] rounded-xl shadow-lg shadow-red-900/40 transition-all active:scale-95"
        >
          <Database className="w-4 h-4" />
          Ingest Sales
        </button>

        <nav className="space-y-1">
          <p className="px-4 text-[9px] font-black text-white/20 uppercase tracking-[0.4em] mb-4">
            Operations Hub
          </p>
          {[
            {
              to: '/dashboard',
              label: 'Portfolio Pulse',
              icon: LayoutDashboard,
            },
            { to: '/inventory', label: 'Commercial Registry', icon: Layers },
            { to: '/bands', label: 'Band Ledger', icon: Target },
            {
              to: '/ai-forecasting',
              label: 'Predictive Modeler',
              icon: LineChart,
            },
            { to: '/vault', label: 'Archive Vault', icon: History },
          ].map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }: any) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-[13px] font-bold transition-all ${isActive ? 'bg-red-600/10 text-white border border-red-600/20' : 'text-slate-500 hover:text-white hover:bg-white/5 border border-transparent'}`
              }
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </NavLink>
          ))}
        </nav>
      </div>

      <SystemStatusTray />

      <IngestionModal
        isOpen={isIngestOpen}
        onClose={() => setIsIngestOpen(false)}
      />
    </aside>
  );
};

export default Sidebar;
