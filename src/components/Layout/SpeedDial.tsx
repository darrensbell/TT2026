import React, { useState } from 'react';
import { Plus, UploadCloud, FileText, LineChart, X } from 'lucide-react';
import * as RRD from 'react-router-dom';

const { Link } = RRD as any;

interface Props {
  onOpenIngest: () => void;
}

const SpeedDial: React.FC<Props> = ({ onOpenIngest }) => {
  const [isOpen, setIsOpen] = useState(false);

  const actions = [
    {
      label: 'Import CSV',
      icon: UploadCloud,
      onClick: onOpenIngest,
      color: 'bg-indigo-600',
    },
    {
      label: 'New Production',
      icon: Plus,
      to: '/productions',
      color: 'bg-emerald-600',
    }, // Link to productions where "Add" exists
    {
      label: 'Forecast',
      icon: LineChart,
      to: '/ai-forecasting',
      color: 'bg-fuchsia-600',
    },
  ];

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3 pointer-events-none">
      {/* Actions */}
      <div
        className={`flex flex-col items-end gap-3 transition-all duration-300 ${isOpen ? 'opacity-100 translate-y-0 pointer-events-auto' : 'opacity-0 translate-y-4 pointer-events-none'}`}
      >
        {actions.map((action, idx) => (
          <div key={idx} className="flex items-center gap-3 group">
            <span className="text-xs font-bold text-white bg-slate-900 px-2 py-1 rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity">
              {action.label}
            </span>
            {action.to ? (
              <Link
                to={action.to}
                className={`p-3 rounded-full text-white shadow-lg shadow-black/30 hover:scale-110 transition-transform ${action.color}`}
                onClick={() => setIsOpen(false)}
              >
                <action.icon className="w-5 h-5" />
              </Link>
            ) : (
              <button
                onClick={() => {
                  action.onClick?.();
                  setIsOpen(false);
                }}
                className={`p-3 rounded-full text-white shadow-lg shadow-black/30 hover:scale-110 transition-transform ${action.color}`}
              >
                <action.icon className="w-5 h-5" />
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Trigger */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`pointer-events-auto p-4 rounded-full text-white shadow-2xl transition-all duration-300 hover:scale-105 active:scale-95 ${isOpen ? 'bg-slate-700 rotate-45' : 'bg-indigo-600 hover:bg-indigo-500'}`}
      >
        {isOpen ? <Plus className="w-6 h-6" /> : <Plus className="w-6 h-6" />}
      </button>
    </div>
  );
};

export default SpeedDial;
