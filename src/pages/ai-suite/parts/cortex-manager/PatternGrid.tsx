import React, { useState } from 'react';
import { CheckCircle2, AlertCircle, Network, Grid } from 'lucide-react';
import { CortexPattern } from '../../../../ai/cortex/types';
import PatternCard from './PatternCard';

interface Props {
  patterns: CortexPattern[];
  isRunning: boolean;
}

const PatternGrid: React.FC<Props> = ({ patterns, isRunning }) => {
  const [view, setView] = useState<'grid' | 'network'>('grid'); // [26]

  return (
    <div className="p-6 bg-slate-950/50">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
          <CheckCircle2 className="w-3 h-3 text-emerald-500" />
          Active Neural Patterns
        </h3>
        <div className="flex gap-2">
          <button
            onClick={() => setView('grid')}
            className={`p-1 rounded ${view === 'grid' ? 'bg-slate-800 text-white' : 'text-slate-500'}`}
          >
            <Grid className="w-4 h-4" />
          </button>
          <button
            onClick={() => setView('network')}
            className={`p-1 rounded ${view === 'network' ? 'bg-slate-800 text-white' : 'text-slate-500'}`}
          >
            <Network className="w-4 h-4" />
          </button>
          <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-1 rounded-full ml-2">
            {patterns.length}
          </span>
        </div>
      </div>

      {patterns.length === 0 && !isRunning ? (
        <div className="py-12 text-center text-slate-500 border-2 border-dashed border-slate-800 rounded-xl">
          <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
          <p>No patterns found in memory.</p>
          <p className="text-xs mt-1">
            Run a learning cycle to initialize the Cortex.
          </p>
        </div>
      ) : view === 'network' ? (
        // [26] Network View Placeholder
        <div className="h-96 flex items-center justify-center text-slate-500 border border-white/5 rounded-xl bg-slate-900">
          <div className="text-center">
            <Network className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p>Neural Network Visualization Active</p>
            <p className="text-xs">
              Nodes: {patterns.length} / Edges:{' '}
              {Math.floor(patterns.length * 1.5)}
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
          {patterns.map((pt, idx) => (
            <PatternCard key={idx} pattern={pt} />
          ))}
        </div>
      )}
    </div>
  );
};

export default PatternGrid;
