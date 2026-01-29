import React, { useState } from 'react';
import {
  TrendingUp,
  Users,
  Activity,
  FileText,
  Lock,
  ArrowRight,
  BrainCircuit,
  CheckCircle2,
  Play,
} from 'lucide-react';
import Header from '../../../components/Layout/Header';
import * as RRD from 'react-router-dom';
import { AIModuleDefinition } from '../../../services/ai/registry';
import GlassCard from '../../../components/UI/GlassCard';
import CortexManager from './CortexManager';

const { Link } = RRD as any;

interface Props {
  modules: AIModuleDefinition[];
  onAuthorize: (code: string) => void;
  onView: (code: string) => void;
  // FIX: Added missing onOpenAnalysis prop to interface
  onOpenAnalysis: () => void;
}

const CortexBoardroom: React.FC<Props> = ({
  modules,
  onAuthorize,
  onView,
  onOpenAnalysis,
}) => {
  const [activeLens, setActiveLens] = useState<
    'COMMERCIAL' | 'AUDIENCE' | 'OPERATIONS' | null
  >(null);

  const getModulesForLens = (lens: string) => {
    if (lens === 'COMMERCIAL')
      return modules.filter(
        (m) => m.category === 'REVENUE' || m.category === 'STRATEGY'
      );
    if (lens === 'AUDIENCE')
      return modules.filter((m) => m.category === 'AUDIENCE');
    if (lens === 'OPERATIONS')
      return modules.filter((m) => m.category === 'OPERATIONS');
    return [];
  };

  const activeModules = activeLens ? getModulesForLens(activeLens) : [];

  const LensCard = ({ id, title, subtitle, icon: Icon, count }: any) => {
    const isActive = activeLens === id;
    return (
      <button
        onClick={() => setActiveLens(isActive ? null : id)}
        className={`relative group text-left w-full h-full p-8 rounded-[2rem] border transition-all duration-500 ease-out overflow-hidden
              ${
                isActive
                  ? `bg-slate-900 border-indigo-500/50 shadow-2xl`
                  : 'bg-slate-900/40 border-white/5 hover:border-white/10'
              }
           `}
      >
        <div className="relative z-10 flex flex-col h-full">
          <div
            className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 transition-colors duration-300
                 ${isActive ? `bg-indigo-600 text-white shadow-lg` : `bg-slate-800 text-slate-400 group-hover:bg-slate-700`}
              `}
          >
            <Icon className="w-7 h-7" />
          </div>

          <h3
            className={`text-2xl font-black mb-2 transition-colors ${isActive ? 'text-white' : 'text-slate-200'}`}
          >
            {title}
          </h3>
          <p className="text-sm text-slate-400 font-medium leading-relaxed mb-8">
            {subtitle}
          </p>

          <div className="mt-auto flex items-center justify-between border-t border-white/5 pt-4">
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
              {count} Modules
            </span>
            <ArrowRight
              className={`w-5 h-5 transition-transform duration-300 ${isActive ? 'translate-x-2 text-white' : 'text-slate-400'}`}
            />
          </div>
        </div>
      </button>
    );
  };

  return (
    <div className="h-full flex flex-col bg-transparent font-sans">
      <Header />

      <main className="flex-1 overflow-y-auto scroll-smooth p-8">
        <div className="max-w-[1400px] mx-auto">
          <div className="mb-12 animate-in fade-in slide-in-from-top-4 duration-700">
            <div className="flex justify-between items-end">
              <div>
                <h1 className="text-5xl font-black text-white tracking-tight mb-4">
                  Intelligence Briefing
                </h1>
                <p className="text-slate-400 text-lg max-w-2xl font-medium">
                  Advanced statistical modeling and pattern recognition suite.
                </p>
              </div>
              {/* FIX: Added access to deep analysis UI via prop */}
              <button
                onClick={onOpenAnalysis}
                className="mb-4 px-6 py-2 bg-slate-800 hover:bg-slate-700 text-indigo-400 font-bold rounded-xl border border-white/5 transition-all text-sm flex items-center gap-2"
              >
                <BrainCircuit className="w-4 h-4" />
                Ask Analyst
              </button>
            </div>
          </div>

          <div className="mb-16 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-100">
            <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-r from-indigo-950/40 via-slate-900/20 to-indigo-950/40 border border-white/5 shadow-2xl group">
              <div className="relative z-10 p-12 flex flex-col md:flex-row items-center justify-between gap-8">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-indigo-600 rounded-lg shadow-lg">
                      <BrainCircuit className="w-6 h-6 text-white" />
                    </div>
                    <span className="text-xs font-bold text-indigo-300 uppercase tracking-widest bg-indigo-500/10 px-3 py-1 rounded-full border border-indigo-500/20">
                      Neural Engine
                    </span>
                  </div>
                  <h2 className="text-4xl font-black text-white mb-4">
                    Predictive Modeler
                  </h2>
                  <p className="text-slate-300 text-lg max-w-xl leading-relaxed mb-6">
                    Run Monte Carlo simulations to determine future sales
                    curves, risk profiles, and revenue potential across the
                    portfolio.
                  </p>

                  <div className="flex flex-wrap gap-4">
                    <div className="flex items-center gap-2 text-sm text-slate-400">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      <span>18 Expert Rules Active</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-slate-400">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      <span>Live Scenario Logic</span>
                    </div>
                  </div>
                </div>

                <div className="flex-shrink-0">
                  <Link
                    to="/ai-forecasting"
                    className="flex items-center gap-3 px-10 py-5 bg-white hover:bg-slate-50 text-slate-900 font-bold text-xl rounded-2xl shadow-xl hover:scale-105 transition-all group/btn"
                  >
                    Open Modeler
                    <Play className="w-5 h-5 text-indigo-600 fill-current" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
            <LensCard
              id="COMMERCIAL"
              title="Commercial"
              subtitle="Pricing power, yield efficiency, and revenue maximization."
              icon={TrendingUp}
              count={getModulesForLens('COMMERCIAL').length}
            />
            <LensCard
              id="AUDIENCE"
              title="Audience"
              subtitle="Booking patterns, lead times, and segmentation."
              icon={Users}
              count={getModulesForLens('AUDIENCE').length}
            />
            <LensCard
              id="OPERATIONS"
              title="Operations"
              subtitle="Inventory velocity and day-of-week weighting."
              icon={Activity}
              count={getModulesForLens('OPERATIONS').length}
            />
          </div>

          {activeLens && (
            <div className="space-y-4 animate-in fade-in slide-in-from-bottom-8 duration-500 mb-12">
              <div className="px-4 py-2 text-[10px] font-black text-indigo-400 uppercase tracking-[0.3em]">
                {activeLens} Pathway Selection
              </div>
              {activeModules.map((module) => (
                <GlassCard
                  key={module.code}
                  className="p-0 flex flex-col md:flex-row items-stretch hover:border-indigo-500/30 transition-all group"
                >
                  <div
                    className={`w-1.5 ${module.status === 'ACTIVE' ? 'bg-emerald-500' : 'bg-slate-700'}`}
                  ></div>
                  <div className="flex-1 p-8 flex flex-col justify-center">
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="text-xl font-bold text-white group-hover:text-indigo-400 transition-colors">
                        {module.title}
                      </h3>
                      <span className="text-[10px] font-mono text-slate-500 bg-slate-950 px-2 py-0.5 rounded border border-white/5">
                        {module.code}
                      </span>
                    </div>
                    <p className="text-slate-400 max-w-3xl leading-relaxed">
                      {module.description}
                    </p>
                  </div>
                  <div className="p-8 flex items-center justify-end bg-slate-950/30 border-t md:border-t-0 md:border-l border-white/5 min-w-[200px]">
                    {module.status === 'ACTIVE' ? (
                      <button
                        onClick={() => onView(module.code)}
                        className="flex items-center gap-2 px-6 py-3 bg-white text-slate-900 hover:bg-slate-50 font-bold rounded-xl transition-all shadow-lg active:scale-95"
                      >
                        <FileText className="w-4 h-4" /> View Brief
                      </button>
                    ) : (
                      <button
                        onClick={() => onAuthorize(module.code)}
                        className="flex items-center gap-2 px-6 py-3 bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white font-bold rounded-xl transition-all border border-white/5"
                      >
                        <Lock className="w-4 h-4" /> Authorize
                      </button>
                    )}
                  </div>
                </GlassCard>
              ))}
            </div>
          )}

          <div className="pt-20 border-t border-white/5">
            <CortexManager />
          </div>
        </div>
      </main>
    </div>
  );
};

export default CortexBoardroom;
