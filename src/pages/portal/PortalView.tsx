import React from 'react';
import * as RRD from 'react-router-dom';
import {
  LayoutDashboard,
  BrainCircuit,
  Archive,
  ArrowRight,
  Activity,
  Sparkles,
  History,
} from 'lucide-react';

const { Link } = RRD as any;

const PortalView: React.FC = () => {
  return (
    <div className="h-full w-full bg-[#0B0F19] overflow-hidden flex flex-col md:flex-row">
      {/* COLUMN 1: TheatreTRACK */}
      <Link
        to="/dashboard"
        className="group relative flex-1 border-r border-white/5 hover:flex-[1.5] transition-all duration-500 ease-out overflow-hidden flex flex-col justify-center p-12 bg-gradient-to-br from-slate-900 via-[#0B0F19] to-indigo-950/20"
      >
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1514306191717-452ec28c7cb1?q=80&w=2070&auto=format&fit=crop')] opacity-[0.03] group-hover:opacity-10 transition-opacity bg-cover bg-center mix-blend-overlay"></div>
        <div className="absolute inset-0 bg-indigo-500/0 group-hover:bg-indigo-500/5 transition-colors duration-500"></div>

        <div className="relative z-10">
          <div className="w-16 h-16 bg-indigo-500/10 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-500 border border-indigo-500/20 shadow-[0_0_30px_rgba(99,102,241,0.15)]">
            <LayoutDashboard className="w-8 h-8 text-indigo-400" />
          </div>

          <h2 className="text-4xl lg:text-5xl font-light text-white mb-2 tracking-tight uppercase">
            THEATRE
            <span className="font-black text-red-600 tracking-tighter">
              TRACK
            </span>
          </h2>
          <p className="text-indigo-200/60 font-medium text-lg mb-8 max-w-sm">
            Live Production Operations & Daily Analytics
          </p>

          <div className="flex items-center gap-3 text-sm font-bold text-white opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-500">
            <span className="bg-indigo-600 px-4 py-2 rounded-lg shadow-lg shadow-indigo-900/50">
              Enter Workspace
            </span>
            <ArrowRight className="w-5 h-5 text-indigo-400" />
          </div>
        </div>
      </Link>

      {/* COLUMN 2: corTEX */}
      <Link
        to="/intelligence"
        className="group relative flex-1 border-r border-white/5 hover:flex-[1.5] transition-all duration-500 ease-out overflow-hidden flex flex-col justify-center p-12 bg-gradient-to-br from-slate-900 via-[#0B0F19] to-fuchsia-950/20"
      >
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1620712943543-bcc4688e7485?q=80&w=2065&auto=format&fit=crop')] opacity-[0.03] group-hover:opacity-10 transition-opacity bg-cover bg-center mix-blend-overlay"></div>
        <div className="absolute inset-0 bg-fuchsia-500/0 group-hover:bg-fuchsia-500/5 transition-colors duration-500"></div>

        <div className="relative z-10">
          <div className="w-16 h-16 bg-fuchsia-500/10 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-500 border border-fuchsia-500/20 shadow-[0_0_30px_rgba(232,121,249,0.15)]">
            <BrainCircuit className="w-8 h-8 text-fuchsia-400" />
          </div>

          <h2 className="text-4xl lg:text-5xl font-light text-white mb-2 tracking-tight uppercase">
            COR
            <span className="font-black text-red-600 tracking-tighter">
              TEX
            </span>
          </h2>
          <p className="text-fuchsia-200/60 font-medium text-lg mb-8 max-w-sm">
            Predictive Intelligence & Forecasting Engine
          </p>

          <div className="flex items-center gap-3 text-sm font-bold text-white opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-500">
            <span className="bg-fuchsia-600 px-4 py-2 rounded-lg shadow-lg shadow-fuchsia-900/50">
              Access Intelligence
            </span>
            <ArrowRight className="w-5 h-5 text-fuchsia-400" />
          </div>
        </div>
      </Link>

      {/* COLUMN 3: TheVAULT */}
      <Link
        to="/vault"
        className="group relative flex-1 hover:flex-[1.5] transition-all duration-500 ease-out overflow-hidden flex flex-col justify-center p-12 bg-gradient-to-br from-slate-900 via-[#0B0F19] to-amber-950/20"
      >
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1461360370896-922624d12aa1?q=80&w=2074&auto=format&fit=crop')] opacity-[0.03] group-hover:opacity-10 transition-opacity bg-cover bg-center mix-blend-overlay"></div>
        <div className="absolute inset-0 bg-amber-500/0 group-hover:bg-amber-500/5 transition-colors duration-500"></div>

        <div className="relative z-10">
          <div className="w-16 h-16 bg-amber-500/10 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-500 border border-amber-500/20 shadow-[0_0_30px_rgba(245,158,11,0.15)]">
            <Archive className="w-8 h-8 text-amber-400" />
          </div>

          <h2 className="text-4xl lg:text-5xl font-light text-white mb-2 tracking-tight uppercase">
            THE
            <span className="font-black text-red-600 tracking-tighter">
              VAULT
            </span>
          </h2>
          <p className="text-amber-200/60 font-medium text-lg mb-8 max-w-sm">
            Historical Archives & Lifetime Data
          </p>

          <div className="flex items-center gap-3 text-sm font-bold text-white opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-500">
            <span className="bg-amber-600 px-4 py-2 rounded-lg shadow-lg shadow-amber-900/50">
              Open Archives
            </span>
            <ArrowRight className="w-5 h-5 text-amber-400" />
          </div>
        </div>
      </Link>
    </div>
  );
};

export default PortalView;
