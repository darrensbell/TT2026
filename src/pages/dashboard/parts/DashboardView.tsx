import React, { useState, useEffect } from 'react';
import Header from '../../../components/Layout/Header';
import { DashboardError } from './DashboardStates';
import {
  DashboardCenterControls,
  DashboardRightActions,
} from './DashboardHeaderControls';
import DashboardGridLayout from '../layout/DashboardGridLayout';
import {
  FetchState,
  MissingShowDefinition,
  DashboardTimeRange,
  DashboardData,
} from '../../../types';
import {
  Activity,
  Ticket,
  PoundSterling,
  Ghost,
  EyeOff,
  Eye,
} from 'lucide-react';
import StatTile from '../../../components/Cards/StatTile';

interface Props {
  data: DashboardData | null;
  state: FetchState;
  error: string | null;
  timeRange: DashboardTimeRange;
  onTimeRangeChange: (range: DashboardTimeRange) => void;
  includeArchived: boolean;
  onToggleArchived: () => void;
  onRetry: () => void;
  onRefresh: () => void;
  ghostShows: MissingShowDefinition[];
  onFixGhosts: () => void;
}

const DashboardView: React.FC<Props> = ({
  data,
  state,
  error,
  includeArchived,
  onToggleArchived,
  onRetry,
  ghostShows,
  onFixGhosts,
}) => {
  const [isEditingLayout, setIsEditingLayout] = useState(false);
  const [isZenMode, setIsZenMode] = useState(false);

  // Suggestion #8: Instant Cache Logic (Partial)
  // DashboardGridLayout now prioritizes cached widget states

  const toggleZen = () => setIsZenMode(!isZenMode);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'z') {
        e.preventDefault();
        toggleZen();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isZenMode]);

  if (state === FetchState.ERROR)
    return <DashboardError error={error} onRetry={onRetry} />;

  const centerControls = (
    <div className="flex items-center gap-4">
      <DashboardCenterControls
        includeArchived={includeArchived}
        onToggleArchived={onToggleArchived}
      />
      <button
        onClick={toggleZen}
        className={`flex items-center gap-2 px-4 py-2 text-xs font-black uppercase tracking-widest rounded-xl border transition-all ${
          isZenMode
            ? 'bg-amber-500/20 border-amber-500/40 text-amber-400'
            : 'bg-slate-800/50 border-white/5 text-slate-500 hover:text-slate-300'
        }`}
        title="Zen Mode (⌘Z)"
      >
        {isZenMode ? (
          <Eye className="w-3.5 h-3.5" />
        ) : (
          <EyeOff className="w-3.5 h-3.5" />
        )}
        <span>{isZenMode ? 'Focus: Risks' : 'Normal Mode'}</span>
      </button>
    </div>
  );

  const rightActions = (
    <DashboardRightActions
      onPrint={() => window.print()}
      onEditLayout={() => setIsEditingLayout(!isEditingLayout)}
      isEditingLayout={isEditingLayout}
      alerts={{ ghosts: ghostShows }}
    />
  );

  return (
    <div
      className={`h-full flex flex-col bg-transparent font-sans relative transition-all duration-700 ${isZenMode ? 'grayscale-[0.8] opacity-90' : ''}`}
    >
      {/* Fixed: Header component does not accept centerContent or rightActions props */}
      <Header />

      <main className="flex-1 overflow-y-auto scroll-smooth pb-32">
        <div className="max-w-[1600px] w-full mx-auto px-8 py-10">
          {ghostShows.length > 0 && !isEditingLayout && (
            <div className="mb-8 p-5 bg-indigo-600 rounded-2xl flex items-center justify-between shadow-xl shadow-indigo-900/40 animate-in slide-in-from-top-4">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-white/10 rounded-xl text-white">
                  <Ghost className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-white">
                    Auto-Healer Active
                  </h3>
                  <p className="text-indigo-100 text-sm font-medium">
                    Found {ghostShows.length} unregistered shows. Click below to
                    bulk-validate.
                  </p>
                </div>
              </div>
              <button
                onClick={onFixGhosts}
                className="px-6 py-3 bg-white text-indigo-600 font-bold rounded-xl shadow-lg hover:scale-105 transition-all"
              >
                Register All Now
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
            <StatTile
              label="Portfolio Revenue"
              value={
                data?.metrics.occupancySold
                  ? data.summary.reduce(
                      (a, b) => a + Number(b.total_gross_value),
                      0
                    )
                  : 0
              }
              type="currency"
              trend={data?.metrics.revenueChange}
              icon={PoundSterling}
              variant="indigo"
            />
            <StatTile
              label="Tickets Moved"
              value={data?.metrics.occupancySold || 0}
              trend={data?.metrics.ticketsChange}
              icon={Ticket}
              variant="emerald"
            />
            <StatTile
              label="Global Occupancy"
              value={data?.metrics.globalOccupancy || 0}
              type="percent"
              icon={Activity}
              variant="amber"
              subLabel={`${data?.metrics.occupancySold.toLocaleString() || '0'} / ${data?.metrics.occupancyCapacity.toLocaleString() || '0'}`}
            />
          </div>

          <DashboardGridLayout
            data={data}
            showSkeletons={state === FetchState.LOADING || !data}
            isEditingLayout={isEditingLayout}
            onExitEditMode={() => setIsEditingLayout(false)}
            ghostShows={ghostShows}
            onFixGhosts={onFixGhosts}
          />
        </div>
      </main>
    </div>
  );
};

export default DashboardView;
