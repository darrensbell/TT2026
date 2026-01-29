
import React, { useState } from 'react';
import { Clipboard, ArrowRight } from 'lucide-react';

interface Props {
  onProcess: (text: string) => void;
}

const PasteStep: React.FC<Props> = ({ onProcess }) => {
  const [text, setText] = useState('');

  const handleProcess = () => {
    if (text.trim()) onProcess(text);
  };

  return (
    <div className="space-y-4 animate-in fade-in slide-in-from-right-2">
      <div>
        <label className="block text-sm font-medium text-slate-400 mb-2">
           Paste CSV / Excel Data
        </label>
        <textarea 
           className="w-full h-64 bg-slate-950 border border-white/10 rounded-lg p-4 font-mono text-xs text-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none resize-none"
           placeholder={`Event Name,Transaction Completed Date Time,Sold Tickets,Sold Gross Value\nHamilton,2023-10-01 14:00:00,2,150.00\n...`}
           value={text}
           onChange={(e) => setText(e.target.value)}
        />
        <p className="text-[10px] text-slate-500 mt-2">
           Ensure the first row contains headers.
        </p>
      </div>

      <button
        onClick={handleProcess}
        disabled={!text.trim()}
        className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
      >
        <Clipboard className="w-4 h-4" />
        Process Text
      </button>
    </div>
  );
};

export default PasteStep;
