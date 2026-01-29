import React from 'react';
import {
  BrainCircuit,
  Play,
  FileText,
  Loader2,
  Database,
  Clock,
} from 'lucide-react';
import { useCortexLogic } from './cortex-manager/useCortexLogic';
import SynapseMonitor from './cortex-manager/SynapseMonitor';
import PatternGrid from './cortex-manager/PatternGrid';
import CortexReport from './cortex-manager/CortexReport';

const CortexManager: React.FC = () => {
  const {
    isRunning,
    statusMsg,
    processedCount,
    savedPatterns,
    lastUpdated,
    report,
    isGeneratingReport,
    handleRunLearning,
    handleGenerateReport,
  } = useCortexLogic();

  return (
    <div className="bg-slate-900 border border-white/10 rounded-xl overflow-hidden mt-8 shadow-2xl">
      {/* HEADER */}
      <div className="p-6 border-b border-white/5 flex flex-col xl:flex-row items-center justify-between gap-6 bg-gradient-to-r from-slate-900 to-indigo-950/30">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-fuchsia-500/10 border border-fuchsia-500/20 rounded-xl text-fuchsia-400 shadow-[0_0_15px_rgba(232,121,249,0.1)]">
            <BrainCircuit
              className={`w-8 h-8 ${isRunning ? 'animate-pulse' : ''}`}
            />
          </div>
          <div>
            <h2 className="text-xl font-black text-white tracking-tight">
              The Cortex™ Visual Learning Lab
            </h2>
            <div className="flex items-center gap-3 mt-1">
              <span
                className={`text-xs font-bold px-2 py-0.5 rounded-full border ${savedPatterns.length > 0 ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-slate-800 border-white/10 text-slate-500'}`}
              >
                {savedPatterns.length > 0 ? 'SYSTEM ONLINE' : 'AWAITING DATA'}
              </span>
              {lastUpdated && (
                <span className="text-xs text-slate-500 flex items-center gap-1">
                  <Clock className="w-3 h-3" /> Last Cycle:{' '}
                  {lastUpdated.toLocaleString()}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex gap-3 w-full xl:w-auto">
          {savedPatterns.length > 0 && (
            <button
              onClick={handleGenerateReport}
              disabled={isRunning || isGeneratingReport}
              className="flex-1 xl:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-lg transition-all disabled:opacity-50"
            >
              {isGeneratingReport ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <FileText className="w-4 h-4" />
              )}
              {isGeneratingReport ? 'Producer Analyzing...' : 'Producer Brief'}
            </button>
          )}

          <button
            onClick={handleRunLearning}
            disabled={isRunning}
            className="flex-1 xl:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-fuchsia-600 hover:bg-fuchsia-500 text-white font-bold rounded-lg transition-all disabled:opacity-50 shadow-lg shadow-fuchsia-900/20 hover:scale-105 active:scale-95"
          >
            {isRunning ? (
              <Database className="w-4 h-4 animate-spin" />
            ) : (
              <Play className="w-4 h-4" />
            )}
            {isRunning ? 'Running Deep Scan...' : 'Run Learning Cycle'}
          </button>
        </div>
      </div>

      <SynapseMonitor
        isRunning={isRunning}
        status={statusMsg}
        count={processedCount}
      />

      <CortexReport markdown={report} />

      <PatternGrid patterns={savedPatterns} isRunning={isRunning} />
    </div>
  );
};

export default CortexManager;
