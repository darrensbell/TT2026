// I have read the Governance File
import React, { useState } from 'react';
import {
  REQUIRED_HEADERS,
  ALL_SUPPORTED_HEADERS,
} from '../../../../services/ingestion/helpers/rowProcessor';
import { ArrowRight, Sparkles, ShieldAlert, Lock } from 'lucide-react';

interface Props {
  foundHeaders: string[];
  initialMapping?: Record<string, string>;
  lockedVenues?: string[];
  onConfirm: (mapping: Record<string, string>, venueName: string) => void;
  onCancel: () => void;
}

const MappingStep: React.FC<Props> = ({
  foundHeaders,
  initialMapping = {},
  lockedVenues = [],
  onConfirm,
  onCancel,
}) => {
  const [mapping, setMapping] =
    useState<Record<string, string>>(initialMapping);
  const [venueName, setVenueName] = useState('');

  const handleChange = (sysKey: string, csvKey: string) => {
    setMapping((prev) => ({ ...prev, [sysKey]: csvKey }));
  };

  const isLockedConflict = lockedVenues.some(
    (v) => v.toLowerCase() === venueName.trim().toLowerCase()
  );
  const isComplete =
    REQUIRED_HEADERS.every((h) => !!mapping[h]) &&
    venueName.trim().length > 0 &&
    !isLockedConflict;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
      <div className="bg-indigo-500/10 border border-indigo-500/20 p-4 rounded-lg flex items-start gap-3">
        <Sparkles className="w-5 h-5 text-indigo-400 flex-shrink-0 mt-0.5" />
        <div>
          <h3 className="text-sm font-bold text-white">AI Suggestion Ready</h3>
          <p className="text-xs text-slate-400 mt-1">
            Gemini has pre-mapped fields for this new format. Please name the
            venue and verify the links below.
          </p>
        </div>
      </div>

      <div className="bg-slate-950 p-4 rounded-xl border border-white/5 relative">
        <label className="block text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-2">
          Venue Identifier
        </label>
        <div className="relative">
          <input
            required
            type="text"
            value={venueName}
            onChange={(e) => setVenueName(e.target.value)}
            placeholder="e.g. The Coliseum"
            className={`w-full bg-slate-900 border rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all ${isLockedConflict ? 'border-red-500/50 text-red-200' : 'border-white/10'}`}
          />
          {isLockedConflict && (
            <div className="absolute right-3 top-2.5">
              <ShieldAlert className="w-4 h-4 text-red-500" />
            </div>
          )}
        </div>
        {isLockedConflict && (
          <p className="text-[10px] text-red-400 mt-2 font-bold flex items-center gap-1">
            <Lock className="w-2.5 h-2.5" /> This name is a Core Protocol.
            Manual override prohibited.
          </p>
        )}
      </div>

      <div className="space-y-3 max-h-[250px] overflow-y-auto pr-2 custom-scrollbar">
        {ALL_SUPPORTED_HEADERS.map((req) => {
          const isAiMatched = !!initialMapping[req];
          const isRequired = REQUIRED_HEADERS.includes(req);
          return (
            <div key={req} className="flex flex-col gap-1.5 mb-2">
              <div className="flex justify-between items-center px-1">
                <span className="text-[10px] font-bold text-slate-500 uppercase">
                  {req}{' '}
                  {isRequired && (
                    <span className="text-red-500 font-black">*</span>
                  )}
                </span>
                {isAiMatched && (
                  <span className="text-[8px] font-black text-indigo-500 uppercase flex items-center gap-1">
                    <Sparkles className="w-2 h-2" /> AI Suggestion
                  </span>
                )}
              </div>
              <select
                value={mapping[req] || ''}
                onChange={(e) => handleChange(req, e.target.value)}
                className={`bg-slate-950 border rounded-lg px-3 py-2 text-xs text-white outline-none focus:ring-2 focus:ring-indigo-500 transition-colors
                         ${isAiMatched ? 'border-indigo-500/30' : 'border-white/10'}
                      `}
              >
                <option value="">
                  {isRequired ? 'Select Header...' : '(Optional) Skip'}
                </option>
                {foundHeaders.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
            </div>
          );
        })}
      </div>

      <div className="flex gap-3 pt-4 border-t border-white/5">
        <button
          onClick={onCancel}
          className="flex-1 py-2 bg-slate-800 text-slate-400 hover:text-white rounded-lg text-xs font-bold transition-colors"
        >
          Cancel
        </button>
        <button
          onClick={() => onConfirm(mapping, venueName)}
          disabled={!isComplete}
          className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
        >
          Save & Import <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default MappingStep;
