import React from 'react';
import { Printer, Layout, Archive } from 'lucide-react';
import SmartAlerts from '../../../components/Layout/SmartAlerts';

interface ControlsProps {
  includeArchived: boolean;
  onToggleArchived: () => void;
}

export const DashboardCenterControls: React.FC<ControlsProps> = ({
  includeArchived,
  onToggleArchived,
}) => {
  return (
    <div className="flex items-center gap-3">
      <button
        onClick={onToggleArchived}
        className={`flex items-center gap-2 px-4 py-2 text-xs font-black uppercase tracking-widest rounded-xl border transition-all ${
          includeArchived
            ? 'bg-amber-500/10 border-amber-500/20 text-amber-400'
            : 'bg-slate-800/50 border-white/5 text-slate-400 hover:text-white'
        }`}
      >
        <Archive className="w-3.5 h-3.5" />
        <span>
          {includeArchived ? 'Viewing All History' : 'Active Portfolio Only'}
        </span>
      </button>
    </div>
  );
};

interface ActionsProps {
  onPrint: () => void;
  onEditLayout: () => void;
  isEditingLayout: boolean;
  alerts?: any;
}

export const DashboardRightActions: React.FC<ActionsProps> = ({
  onPrint,
  onEditLayout,
  isEditingLayout,
  alerts,
}) => {
  return (
    <div className="flex items-center gap-3">
      {alerts && (
        <SmartAlerts
          ghosts={alerts.ghosts || []}
          zeroSales={alerts.zeroSales || []}
          redFlags={alerts.redFlags || []}
        />
      )}

      <button
        type="button"
        onClick={onEditLayout}
        className={`p-2.5 rounded-xl transition-all border ${
          isEditingLayout
            ? 'bg-indigo-600 text-white border-indigo-500 shadow-lg shadow-indigo-900/40'
            : 'bg-slate-800/50 text-slate-400 border-white/5 hover:text-white'
        }`}
        title="Customize Layout"
      >
        <Layout className="w-5 h-5" />
      </button>

      <button
        type="button"
        onClick={onPrint}
        className="no-print p-2.5 bg-slate-800/50 text-slate-400 hover:text-white rounded-xl border border-white/5 transition-all"
        title="Print Summary"
      >
        <Printer className="w-5 h-5" />
      </button>
    </div>
  );
};
