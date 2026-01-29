import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import GlassCard from './GlassCard';

interface Props {
  type: 'loading' | 'error';
  message?: string;
  onRetry?: () => void;
}

const FeedbackState: React.FC<Props> = ({ type, message, onRetry }) => {
  if (type === 'loading') {
    return (
      <div className="absolute top-0 left-0 right-0 z-50">
        <div className="h-0.5 bg-indigo-500/20 w-full overflow-hidden">
          <div
            className="h-full bg-indigo-500 animate-[loading_1.5s_infinite_linear] shadow-[0_0_8px_rgba(99,102,241,0.8)]"
            style={{ width: '30%', transformOrigin: 'left' }}
          />
        </div>
        <style>{`
          @keyframes loading {
            0% { transform: translateX(-100%); }
            100% { transform: translateX(350%); }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="flex-1 flex items-center justify-center p-8 animate-in fade-in duration-500">
      <GlassCard className="p-8 max-w-md text-center border-rose-500/20">
        <div className="w-12 h-12 bg-rose-500/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-rose-500/20">
          <AlertCircle className="w-6 h-6 text-rose-500" />
        </div>
        <h2 className="text-xl font-bold text-white mb-2">Sync Interrupted</h2>
        <p className="text-slate-400 mb-6 text-sm">
          {message || 'The data stream was interrupted.'}
        </p>
        {onRetry && (
          <button
            onClick={onRetry}
            className="flex items-center gap-2 mx-auto px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-500 transition-all shadow-lg"
          >
            <RefreshCw className="w-4 h-4" />
            Retry Sync
          </button>
        )}
      </GlassCard>
    </div>
  );
};

export default FeedbackState;
