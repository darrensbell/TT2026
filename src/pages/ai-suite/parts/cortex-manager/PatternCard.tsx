import React from 'react';
import { Clock, BarChart3, Zap, BrainCircuit } from 'lucide-react';
import { CortexPattern } from '../../../../ai/cortex/types';
import { PatternVisualizer } from './PatternVisualizers';

interface Props {
  pattern: CortexPattern;
}

const getIconForCode = (code: string) => {
  if (code.startsWith('TEMP'))
    return <Clock className="w-4 h-4 text-blue-400" />;
  if (code.startsWith('REV'))
    return <BarChart3 className="w-4 h-4 text-emerald-400" />;
  if (code.startsWith('LIFE'))
    return <Zap className="w-4 h-4 text-amber-400" />;
  return <BrainCircuit className="w-4 h-4 text-fuchsia-400" />;
};

const PatternCard: React.FC<Props> = ({ pattern }) => {
  const parts = pattern.pattern_code.split('_');
  const category = parts[0];
  const title = parts.slice(2).join(' ');

  return (
    <div className="p-4 rounded-xl bg-slate-900 border border-white/5 hover:border-indigo-500/30 transition-colors group flex flex-col h-full">
      <div className="flex justify-between items-start mb-2">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-md bg-slate-800 group-hover:bg-slate-700 transition-colors">
            {getIconForCode(pattern.pattern_code)}
          </div>
          <div>
            <div className="text-[10px] font-bold text-slate-500 uppercase">
              {category}
            </div>
            <div className="text-xs font-bold text-slate-200">{title}</div>
          </div>
        </div>
        <div
          className="text-[9px] font-mono text-slate-600"
          title="Records analyzed"
        >
          n={pattern.sample_size.toLocaleString()}
        </div>
      </div>

      <div className="flex-1">
        <PatternVisualizer pattern={pattern} />
      </div>

      <div className="mt-3 flex items-center justify-between pt-3 border-t border-white/5">
        <div className="text-[10px] text-slate-500">Confidence</div>
        <div className="flex items-center gap-1">
          <div className="w-16 h-1 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-500"
              style={{ width: `${(pattern.confidence_score || 0) * 100}%` }}
            ></div>
          </div>
          <span className="text-[10px] font-bold text-emerald-500">
            {Math.round((pattern.confidence_score || 0) * 100)}%
          </span>
        </div>
      </div>
    </div>
  );
};

export default PatternCard;
