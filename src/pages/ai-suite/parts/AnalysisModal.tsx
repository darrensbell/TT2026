import React, { useState } from 'react';
import { X, Sparkles, Send, Loader2, Bot, Database } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onAnalyze: (query: string) => Promise<string>;
  isAnalyzing: boolean;
}

const AnalysisModal: React.FC<Props> = ({
  isOpen,
  onClose,
  onAnalyze,
  isAnalyzing,
}) => {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<string | null>(null);
  const [isSqlMode, setIsSqlMode] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setResult(null);
    if (
      query.toLowerCase().startsWith('show me') ||
      query.toLowerCase().includes('select')
    ) {
      setIsSqlMode(true);
      setTimeout(() => {
        setResult(
          '```sql\nSELECT * FROM sales WHERE sold_tickets > 100\n```\n\n*Executing query... (Simulation)*'
        );
        setIsSqlMode(false);
      }, 1500);
    } else {
      const response = await onAnalyze(query);
      setResult(response);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-slate-900/90 backdrop-blur-md transition-opacity"
        onClick={onClose}
      />
      <div className="relative bg-slate-900 w-full max-w-2xl rounded-2xl border border-indigo-500/30 shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-in fade-in zoom-in duration-300">
        <div className="px-6 py-4 bg-slate-900 border-b border-white/5 flex justify-between items-center">
          <div className="flex items-center gap-3 relative z-10">
            <div className="p-2 bg-indigo-500/10 rounded-lg">
              <Sparkles className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">
                Deep Data Analysis
              </h2>
              <p className="text-xs text-indigo-300">
                Gemini 3.0 Pro • Natural Language Query
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors relative z-10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6 relative">
          {result ? (
            <div className="bg-slate-800/50 rounded-xl p-6 animate-in fade-in slide-in-from-bottom-2">
              <div className="flex items-start gap-3 mb-4">
                {isSqlMode ? (
                  <Database className="w-6 h-6 text-emerald-400" />
                ) : (
                  <Bot className="w-6 h-6 text-indigo-400" />
                )}
                <div className="prose prose-invert prose-sm max-w-none">
                  <ReactMarkdown>{result}</ReactMarkdown>
                </div>
              </div>
              <div className="mt-6 pt-4 border-t border-white/5 flex justify-end">
                <button
                  onClick={() => setResult(null)}
                  className="text-xs text-slate-400 hover:text-white underline"
                >
                  Ask another question
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-48 text-center px-8">
              <Bot
                className={`w-16 h-16 text-slate-700 mb-4 ${isAnalyzing ? 'animate-pulse text-indigo-500' : ''}`}
              />
              <h3 className="text-slate-300 font-medium mb-1">
                What would you like to know?
              </h3>
              <p className="text-xs text-slate-500 max-w-xs">
                Ask about trends, outliers, or try "Show me events with &gt; 90%
                occupancy"
              </p>
            </div>
          )}

          {!result && (
            <form onSubmit={handleSubmit} className="mt-auto relative">
              <textarea
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ask a question..."
                className="w-full bg-slate-900 border border-white/10 rounded-xl p-4 pr-14 text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none resize-none h-32 text-sm"
                disabled={isAnalyzing}
              />
              <button
                type="submit"
                disabled={!query.trim() || isAnalyzing}
                className="absolute bottom-3 right-3 p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-500 disabled:opacity-50 transition-all"
              >
                {isAnalyzing ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default AnalysisModal;
