import React, { useState } from 'react';
import { Loader2, RefreshCw, BrainCircuit, Layers, Sliders, Settings2, Target } from 'lucide-react';
import { ShowMetadata } from '../../../types';
import IntelligenceManager from './IntelligenceManager';

interface Props {
  eventName: string;
  allEventNames: string[];
  isLoadingShows: boolean;
  onEventChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  loading: boolean;
  onRunForecast: () => void;
  targetInfo: { target: number, isEstimated: boolean } | null;
  forecastDates?: { opening: Date | null, closing: Date | null };
  metadata: ShowMetadata | null;
  onOpenMetadata: () => void;
  scenarioFactor?: number;
  setScenarioFactor?: (val: number) => void;
  dataQualityScore?: number;
  hideSelector?: boolean;
}

export const ForecastingControls: React.FC<Props> = ({
  eventName,
  allEventNames,
  isLoadingShows,
  onEventChange,
  loading,
  onRunForecast,
  metadata,
  onOpenMetadata,
  scenarioFactor = 1.0,
  setScenarioFactor,
  hideSelector = false
}) => {
  const [isIntelOpen, setIsIntelOpen] = useState(false);

  return (
    <>
      <div className="space-y-6">
        <div className="flex flex-col xl:flex-row items-start xl:items-center justify-between gap-6">
           <div className="flex items-start gap-4">
              <div className="p-3 bg-indigo-600 rounded-2xl shadow-2xl shadow-indigo-500/20 text-white flex-shrink-0 border border-white/10">
                 <BrainCircuit className="w-8 h-8" />
              </div>
              <div className="min-w-0">
                 {!eventName ? (
                    <div className="flex flex-col gap-1">
                       <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Algorithm Launchpad</p>
                       <EventSelector 
                          eventName={eventName} 
                          allEventNames={allEventNames} 
                          isLoading={isLoadingShows} 
                          onChange={onEventChange} 
                       />
                    </div>
                 ) : (
                    <>
                       <div className="flex items-center gap-3 mb-2">
                          <h1 className="text-3xl font-black text-white leading-none">
                             {decodeURIComponent(eventName)}
                          </h1>
                          {metadata && (
                             <span className="text-[10px] bg-slate-800 text-slate-400 px-3 py-1 rounded-full border border-white/10 font-black uppercase tracking-widest">
                                {metadata.genre} • {metadata.scale}
                             </span>
                          )}
                       </div>
                       
                       <div className="flex items-center gap-3 text-slate-400 text-sm mt-1">
                          {!hideSelector && (
                             <EventSelector 
                                eventName={eventName} 
                                allEventNames={allEventNames} 
                                isLoading={isLoadingShows} 
                                onChange={onEventChange} 
                             />
                          )}
                          {metadata ? (
                             <span className="flex items-center gap-1.5 text-emerald-500 text-[10px] font-black uppercase tracking-[0.2em] bg-emerald-500/10 px-3 py-1.5 rounded-lg border border-emerald-500/20">
                                <Target className="w-3 h-3" /> Historical DNA Active
                             </span>
                          ) : (
                             <button onClick={onOpenMetadata} className="text-amber-400 text-xs font-bold underline hover:text-amber-300 transition-colors">
                                Classify for Context
                             </button>
                          )}
                       </div>
                    </>
                 )}
              </div>
           </div>
           
           {eventName && (
              <div className="flex items-center gap-4 w-full xl:w-auto justify-between xl:justify-end">
                {setScenarioFactor && (
                   <div className="hidden lg:flex bg-slate-900 border border-white/5 p-2 rounded-2xl items-center gap-4">
                      <div className="flex items-center gap-2 text-[10px] font-black text-slate-500 pl-3 uppercase tracking-[0.2em]">
                         <Sliders className="w-3 h-3" />
                         Scenario
                      </div>
                      <input 
                         type="range" min="0.8" max="1.5" step="0.05" 
                         value={scenarioFactor}
                         onChange={(e) => setScenarioFactor(parseFloat(e.target.value))}
                         className="w-24 accent-indigo-500 cursor-pointer h-1 bg-slate-800 rounded-full appearance-none"
                      />
                      <span className="text-xs font-mono text-white w-10 text-right pr-2">
                         {Math.round((scenarioFactor - 1) * 100) > 0 ? '+' : ''}{Math.round((scenarioFactor - 1) * 100)}%
                      </span>
                   </div>
                )}

                <div className="flex gap-2">
                   <button 
                      onClick={() => setIsIntelOpen(true)} 
                      className="flex items-center gap-2 px-5 py-3.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-black rounded-2xl border border-white/5 transition-all uppercase tracking-widest text-[10px]"
                   >
                      <Settings2 className="w-4 h-4 text-indigo-400" />
                      Parameters
                   </button>

                   <button 
                      onClick={onRunForecast} 
                      className="flex items-center gap-2 px-8 py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-black rounded-2xl shadow-2xl shadow-indigo-900/40 transition-all uppercase tracking-widest text-[10px]"
                   >
                      <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                      {loading ? 'Thinking...' : 'Simulate'}
                   </button>
                </div>
              </div>
           )}
        </div>
      </div>

      {isIntelOpen && (
         <IntelligenceManager 
            eventName={decodeURIComponent(eventName)}
            onClose={() => setIsIntelOpen(false)}
            onRefresh={onRunForecast}
         />
      )}
    </>
  );
};

export const EventSelector: React.FC<{
  eventName: string,
  allEventNames: string[],
  isLoading: boolean,
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void
}> = ({ eventName, allEventNames, isLoading, onChange }) => (
   <div className="w-full max-w-[280px] relative">
      <select 
        onChange={onChange}
        value={eventName ? decodeURIComponent(eventName) : ''}
        disabled={isLoading}
        className="w-full bg-slate-900 border border-white/10 rounded-xl px-5 py-2.5 text-[11px] font-black text-slate-400 appearance-none focus:ring-2 focus:ring-indigo-500 focus:text-white outline-none disabled:opacity-50 transition-all uppercase tracking-[0.15em] cursor-pointer"
      >
         <option value="" disabled>{isLoading ? "FETCHING..." : "SELECT PRODUCTION"}</option>
         {allEventNames.map(n => <option key={n} value={n}>{n}</option>)}
      </select>
      <div className="absolute right-4 top-3 pointer-events-none text-slate-600">
         <Loader2 className={`w-4 h-4 ${isLoading ? 'animate-spin' : 'hidden'}`} />
      </div>
   </div>
);