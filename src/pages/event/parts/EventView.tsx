import React, { useState, useEffect, useMemo } from 'react';
import {
  Loader2,
  AlertCircle,
  XCircle,
  Table2,
  Activity,
  Settings,
  CalendarRange,
  LineChart,
  Edit2,
  Users,
  Target,
  Coins,
  BarChart3,
} from 'lucide-react';
import * as RRD from 'react-router-dom';
import GlassCard from '../../../components/UI/GlassCard';

import EventHeader from './EventHeader';
import EventHero from './EventHero';
import EventKPIs from './EventKPIs';
import EventCharts from './EventCharts';
import EventTables from './EventTables';
import ExportOptionsModal from '../modals/ExportOptionsModal';
import ForecastingDashboard from '../../../ai/forecasting/ForecastingDashboard';
import ShowModal from '../../shows/modals/ShowModal';

import { EventDetailData, FetchState, ShowDefinition } from '../../../types';
import { usePrint } from '../../../hooks/usePrint';
import { useEventPdf } from '../../../hooks/useEventPdf';
import { getEventDateRange } from '../../../services/sales/getForecastingData';
import { formatCurrency, formatNumber } from '../../../utils/currency';

const { useSearchParams } = RRD as any;

interface Props {
  eventName: string;
  data: EventDetailData | null;
  state: FetchState;
  error: string | null;
  onRetry: () => void;
  onSaveShow: (show: Partial<ShowDefinition>) => Promise<void>;
}

const EventView: React.FC<Props> = ({
  eventName,
  data,
  state,
  error,
  onRetry,
  onSaveShow,
}) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'snapshot';

  const [errorLogs, setErrorLogs] = useState<{ id: string; msg: string }[]>([]);
  const [dateRange, setDateRange] = useState<{
    firstPerf: string | null;
    lastPerf: string | null;
  }>({ firstPerf: null, lastPerf: null });
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  const [editingSettingsShow, setEditingSettingsShow] =
    useState<ShowDefinition | null>(null);
  const [isSavingSettings, setIsSavingSettings] = useState(false);

  const { exportPdf, loadingPdf, pdfError } = useEventPdf(
    eventName,
    data,
    dateRange.firstPerf
  );
  const { handlePrint, printError } = usePrint(`Report_${eventName}`);

  useEffect(() => {
    if (printError)
      setErrorLogs((prev) => [
        ...prev,
        { id: Math.random().toString(), msg: `Print failed: ${printError}` },
      ]);
    if (pdfError)
      setErrorLogs((prev) => [
        ...prev,
        { id: Math.random().toString(), msg: `Export failed: ${pdfError}` },
      ]);
  }, [printError, pdfError]);

  useEffect(() => {
    if (eventName) {
      getEventDateRange(eventName).then((r) =>
        setDateRange({ firstPerf: r.firstPerformance, lastPerf: r.maxDate })
      );
    }
  }, [eventName]);

  const handleTabChange = (tab: string) => {
    setSearchParams({ tab });
  };

  const handleSettingsSave = async (updatedShow: Partial<ShowDefinition>) => {
    setIsSavingSettings(true);
    try {
      await onSaveShow(updatedShow);
      setEditingSettingsShow(null);
    } catch (e: any) {
      setErrorLogs((prev) => [
        ...prev,
        { id: Math.random().toString(), msg: `Save failed: ${e.message}` },
      ]);
    } finally {
      setIsSavingSettings(false);
    }
  };

  const tabs = [
    { id: 'snapshot', label: 'Snapshot', icon: BarChart3 },
    { id: 'analysis', label: 'Sales Log', icon: Table2 },
    { id: 'forecasting', label: 'Forecasting', icon: LineChart },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  if (state === FetchState.LOADING) {
    return (
      <div className="h-screen flex items-center justify-center bg-slate-950">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
          <p className="text-slate-400 font-medium tracking-widest uppercase text-xs">
            Accessing Production Vault...
          </p>
        </div>
      </div>
    );
  }

  if (state === FetchState.ERROR || (state === FetchState.SUCCESS && !data)) {
    return (
      <div className="h-screen flex items-center justify-center bg-slate-950 p-6">
        <GlassCard className="p-8 max-w-md text-center border-red-500/20">
          <div className="w-12 h-12 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-500/20">
            <AlertCircle className="w-6 h-6 text-red-500" />
          </div>
          <h2 className="text-xl font-bold text-white mb-2">
            Sync Interrupted
          </h2>
          <p className="text-slate-400 mb-6 text-sm leading-relaxed">
            {error ||
              'Could not find valid production data for this identifier.'}
          </p>
          <div className="flex gap-3 justify-center">
            <button
              onClick={onRetry}
              className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-900/40"
            >
              Retry Data Sync
            </button>
          </div>
        </GlassCard>
      </div>
    );
  }

  if (!data) return null;

  const venueName =
    data.shows.length > 0 ? data.shows[0].venue_name : 'Unknown Venue';

  return (
    <div className="h-full flex flex-col bg-transparent font-sans">
      <EventHeader
        eventName={eventName}
        venueName={venueName}
        loadingPdf={loadingPdf}
        onPrint={handlePrint}
        onOpenExport={() => setIsExportModalOpen(true)}
      />

      <ExportOptionsModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        onExport={exportPdf}
        loading={loadingPdf}
      />

      <main className="flex-1 overflow-y-auto scroll-smooth pb-32">
        <div className="max-w-[1600px] w-full mx-auto px-6 py-10">
          <EventHero
            eventName={eventName}
            venueName={venueName}
            firstPerfDate={dateRange.firstPerf}
            lastPerfDate={dateRange.lastPerf}
          />

          {/* [Item 7] Hub Tabs - Segmented Control Visual */}
          <div className="flex justify-center mb-10 sticky top-4 z-30 pointer-events-none">
            <div className="flex bg-slate-900/80 backdrop-blur-2xl p-1 rounded-2xl border border-white/10 shadow-2xl pointer-events-auto">
              {tabs.map((tab) => {
                const isActive = activeTab === tab.id;
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => handleTabChange(tab.id)}
                    className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest flex items-center gap-2.5 transition-all duration-300
                           ${
                             isActive
                               ? 'bg-indigo-600 text-white shadow-[0_0_20px_rgba(79,70,229,0.4)]'
                               : 'text-slate-500 hover:text-slate-200 hover:bg-white/5'
                           }
                        `}
                  >
                    <Icon
                      className={`w-3.5 h-3.5 ${isActive ? 'animate-in zoom-in-50' : ''}`}
                    />
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Error Feed */}
          {errorLogs.length > 0 && (
            <div className="mb-6 space-y-2 no-print">
              {errorLogs.map((err) => (
                <div
                  key={err.id}
                  className="bg-red-500/10 border border-red-500/20 p-4 rounded-xl flex justify-between items-center animate-in slide-in-from-top-4"
                >
                  <div className="flex items-center gap-3">
                    <AlertCircle className="w-5 h-5 text-red-500" />
                    <span className="text-sm text-red-400 font-bold">
                      {err.msg}
                    </span>
                  </div>
                  <button
                    onClick={() =>
                      setErrorLogs((prev) =>
                        prev.filter((e) => e.id !== err.id)
                      )
                    }
                    className="text-red-400 hover:text-red-200 p-1"
                  >
                    <XCircle className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            {activeTab === 'snapshot' && (
              <>
                <EventKPIs data={data} firstPerfDate={dateRange.firstPerf} />
                <div className="mt-8">
                  <EventCharts data={data} />
                </div>
              </>
            )}

            {activeTab === 'analysis' && (
              <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
                <EventTables data={data} />
              </div>
            )}

            {activeTab === 'forecasting' && (
              <div className="bg-slate-950/40 rounded-3xl border border-white/5 min-h-[600px] overflow-hidden shadow-2xl">
                <ForecastingDashboard />
              </div>
            )}

            {activeTab === 'settings' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
                {data.shows.map((show) => (
                  <div
                    key={show.show_id}
                    className="bg-slate-900/50 border border-white/5 rounded-3xl p-8 hover:border-indigo-500/30 transition-all group relative overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                      <Settings className="w-32 h-32 text-indigo-500" />
                    </div>

                    <div className="flex justify-between items-start mb-8 relative z-10">
                      <div>
                        <h3 className="text-xl font-black text-white flex items-center gap-3">
                          <CalendarRange className="w-5 h-5 text-indigo-500" />
                          {show.show_time} Profile
                        </h3>
                        <p className="text-sm text-slate-500 font-bold uppercase tracking-widest mt-1">
                          {show.venue_name}
                        </p>
                      </div>
                      <button
                        onClick={() => setEditingSettingsShow(show)}
                        className="p-3 bg-indigo-500/10 text-indigo-400 hover:bg-indigo-600 hover:text-white rounded-xl transition-all shadow-sm"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="space-y-3 relative z-10">
                      <div className="flex justify-between items-center p-4 bg-slate-950/50 rounded-2xl border border-white/5">
                        <div className="flex items-center gap-2 text-slate-500 text-[10px] font-black uppercase tracking-widest">
                          <Users className="w-3.5 h-3.5" /> Performance Capacity
                        </div>
                        <div className="text-white font-mono font-bold">
                          {formatNumber(show.venue_total_capacity)}
                        </div>
                      </div>

                      <div className="flex justify-between items-center p-4 bg-slate-950/50 rounded-2xl border border-white/5">
                        <div className="flex items-center gap-2 text-slate-500 text-[10px] font-black uppercase tracking-widest">
                          <Target className="w-3.5 h-3.5" /> Revenue Budget
                        </div>
                        <div className="text-emerald-400 font-mono font-black">
                          {formatCurrency(show.revenue_target)}
                        </div>
                      </div>

                      <div className="flex justify-between items-center p-4 bg-slate-950/50 rounded-2xl border border-white/5">
                        <div className="flex items-center gap-2 text-slate-500 text-[10px] font-black uppercase tracking-widest">
                          <Coins className="w-3.5 h-3.5" /> Operating Cost
                        </div>
                        <div className="text-amber-500 font-mono font-bold">
                          {formatCurrency(show.production_cost)}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      <ShowModal
        isOpen={!!editingSettingsShow}
        onClose={() => setEditingSettingsShow(null)}
        showToEdit={editingSettingsShow}
        onSave={handleSettingsSave}
        isSaving={isSavingSettings}
      />
    </div>
  );
};

export default EventView;
