import React, { useState, useEffect } from 'react';
import { X, Trash2, AlertTriangle } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  showName: string;
  isDeleting: boolean;
}

const DeleteConfirmationModal: React.FC<Props> = ({
  isOpen,
  onClose,
  onConfirm,
  showName,
  isDeleting,
}) => {
  const [confirmText, setConfirmText] = useState('');
  const [isChecked, setIsChecked] = useState(false);

  // Reset state when opening
  useEffect(() => {
    if (isOpen) {
      setConfirmText('');
      setIsChecked(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const isConfirmed = confirmText === 'DELETE' && isChecked;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-slate-950/90 backdrop-blur-md transition-opacity"
        onClick={!isDeleting ? onClose : undefined}
      />

      <div className="relative bg-slate-900 border border-red-500/30 w-full max-w-md rounded-2xl p-6 shadow-2xl animate-in fade-in zoom-in duration-300">
        <div className="flex justify-between items-start mb-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-red-500/10 rounded-full text-red-500 border border-red-500/20">
              <Trash2 className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-black text-white">
                Delete Production?
              </h2>
              <p className="text-xs text-red-400 font-bold uppercase tracking-widest">
                Permanent Action
              </p>
            </div>
          </div>
          {!isDeleting && (
            <button
              onClick={onClose}
              className="text-slate-500 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        <div className="bg-red-950/30 border border-red-900/30 p-4 rounded-xl mb-6">
          <p className="text-slate-300 text-sm leading-relaxed">
            You are about to permanently delete{' '}
            <strong className="text-white">{showName}</strong>.
          </p>
          <div className="mt-3 flex items-start gap-2 text-xs text-red-300">
            <AlertTriangle className="w-4 h-4 flex-shrink-0" />
            <span>
              This will wipe all sales records, forecasts, and historical data
              associated with this show ID. This cannot be undone.
            </span>
          </div>
        </div>

        <div className="space-y-4 mb-8">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-2">
              Type{' '}
              <span className="text-white font-mono bg-slate-800 px-1 rounded">
                DELETE
              </span>{' '}
              to confirm
            </label>
            <input
              type="text"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              className="w-full bg-slate-950 border border-white/10 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all font-mono"
              placeholder="DELETE"
              autoComplete="off"
            />
          </div>

          <label className="flex items-center gap-3 cursor-pointer group">
            <input
              type="checkbox"
              checked={isChecked}
              onChange={(e) => setIsChecked(e.target.checked)}
              className="w-5 h-5 rounded border-slate-600 bg-slate-800 text-red-600 focus:ring-red-500 transition-colors"
            />
            <span className="text-sm text-slate-400 group-hover:text-slate-200 transition-colors">
              I understand this action is permanent.
            </span>
          </label>
        </div>

        <div className="flex gap-3">
          <button
            onClick={onClose}
            disabled={isDeleting}
            className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl transition-all disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={!isConfirmed || isDeleting}
            className={`flex-1 py-3 font-bold rounded-xl transition-all flex items-center justify-center gap-2
                 ${
                   !isConfirmed || isDeleting
                     ? 'bg-slate-800 text-slate-500 cursor-not-allowed opacity-50'
                     : 'bg-red-600 hover:bg-red-500 text-white shadow-lg shadow-red-900/20'
                 }
              `}
          >
            {isDeleting ? 'Deleting...' : 'Delete Forever'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteConfirmationModal;
