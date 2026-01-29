// I have read the Governance File
import React, { useEffect, useState, useCallback } from 'react';
import * as RRD from 'react-router-dom';
import Header from '../../components/Layout/Header';
import FeedbackState from '../../components/UI/FeedbackState';
import EventHero from './parts/EventHero';
import EventKPIs from './parts/EventKPIs';
import EventCharts from './parts/EventCharts';
import EventTables from './parts/EventTables';
import ForecastingDashboard from '../../ai/forecasting/ForecastingDashboard';
import ShowModal from '../shows/modals/ShowModal';
import ExportOptionsModal from './modals/ExportOptionsModal';
import { FetchState, ShowDefinition, PriceBandMetric } from '../../types';
import { salesService } from '../../services/salesService';
import { saveShow } from '../../services/shows/manageShows';
import { useEventPdf, ReportType } from '../../hooks/useEventPdf';
import {
  Printer,
  FileBarChart,
  BarChart3,
  Table2,
  Settings,
  LineChart,
  Edit2,
  ShieldCheck,
  Tag,
  LayoutGrid,
} from 'lucide-react';
import { formatCurrency, formatNumber } from '../../utils/formatters';

const { useParams, useSearchParams } = RRD as any;

const EventPage: React.FC = () => {
  const { eventName } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const [data, setData] = useState<any | null>(null);
  const [state, setState] = useState(FetchState.IDLE);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [editingShow, setEditingShow] = useState<ShowDefinition | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const activeTab = searchParams.get('tab') || 'snapshot';

  const { exportPdf, loadingPdf } = useEventPdf(
    decodeURIComponent(eventName || ''),
    data,
    data?.firstPerformanceDate
  );

  const load = useCallback(async () => {
    if (!eventName) return;
    setState(FetchState.LOADING);
    try {
      const result = await salesService.getEventDetail(
        decodeURIComponent(eventName)
      );
      if (!result || !result.summary) {
        setState(FetchState.ERROR);
        return;
      }
      setData(result);
      setState(FetchState.SUCCESS);
    } catch (e) {
      console.error('Event load error:', e);
      setState(FetchState.ERROR);
    }
  }, [eventName]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSaveShow = async (updatedData: Partial<ShowDefinition>) => {
    setIsSaving(true);
    try {
      await saveShow(updatedData);
      setIsEditModalOpen(false);
      load();
    } catch (e) {
      console.error(e);
    } finally {
      setIsSaving(false);
    }
  };

  const handlePdfExport = (type: ReportType, action: 'download' | 'share') => {
    exportPdf(type, action);
    if (action === 'download') setIsExportModalOpen(false);
  };

  const tabs = [
    { id: 'snapshot', label: 'Snapshot', icon: BarChart3 },
    { id: 'inventory', label: 'Inventory', icon: LayoutGrid },
    { id: 'analysis', label: 'Transaction Log', icon: Table2 },
    { id: 'forecasting', label: 'Forecasting', icon: LineChart },
    { id: 'settings', label: 'Config', icon: Settings },
  ];

  if (state === FetchState.ERROR)
    return (
      <FeedbackState
        type="error"
        message="Production data not found."
        onRetry={load}
      />
    );

  return (
    <div className="h-full flex flex-col font-sans bg-[#020617]">
      <Header />
      {state === FetchState.LOADING && <FeedbackState type="loading" />}

      <main className="flex-1 overflow-y-auto p-4 custom-scrollbar">
        <div className="max-w-full mx-auto">
          {data && (
            <div className="animate-in fade-in duration-300">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
                <EventHero
                  eventName={decodeURIComponent(eventName!)}
                  venueName={data.shows?.[0]?.venue_name || 'Production Hub'}
                  firstPerfDate={data.firstPerformanceDate}
                />
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setIsExportModalOpen(true)}
                    className="flex items-center gap-2.5 px-4 py-2 bg-red-600/10 border border-red-600/20 text-red-400 hover:bg-red-600/20 rounded-xl transition-all text-[10px] font-black uppercase tracking-[0.2em] shadow-lg shadow-red-900/10"
                    title="Access Intelligence Export Suite"
                  >
                    <FileBarChart className="w-3.5 h-3.5" />
                    PDF SUITE
                  </button>
                  <button
                    onClick={() => window.print()}
                    className="p-2.5 bg-white/5 border border-white/10 text-slate-500 hover:text-white rounded-xl transition-all"
                    title="Print Screen"
                  >
                    <Printer className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex gap-8 border-b border-white/[0.03] mb-4 overflow-x-auto">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setSearchParams({ tab: tab.id })}
                    className={`pb-2 text-[10px] font-black uppercase tracking-[0.2em] transition-all relative whitespace-nowrap ${activeTab === tab.id ? 'text-white' : 'text-slate-600 hover:text-slate-400'}`}
                  >
                    {tab.label}
                    {activeTab === tab.id && (
                      <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-red-600 shadow-[0_0_12px_#dc2626]"></div>
                    )}
                  </button>
                ))}
              </div>

              <div className="min-h-[400px]">
                {activeTab === 'snapshot' && (
                  <div className="space-y-4">
                    <EventKPIs
                      data={data}
                      firstPerfDate={data.firstPerformanceDate}
                    />
                    <EventCharts data={data} />
                  </div>
                )}

                {activeTab === 'inventory' && (
                  <div className="bg-white/[0.01] border border-white/[0.05] rounded-2xl overflow-hidden shadow-2xl">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="bg-white/[0.02] border-b border-white/5">
                          <th className="px-6 py-3 text-[9px] font-black text-red-600 uppercase tracking-[0.3em]">
                            Pricing Tier
                          </th>
                          <th className="px-6 py-3 text-[9px] font-black text-slate-500 uppercase tracking-[0.3em] text-right">
                            Sold Qty
                          </th>
                          <th className="px-6 py-3 text-[9px] font-black text-slate-500 uppercase tracking-[0.3em] text-right">
                            Gross Rev
                          </th>
                          <th className="px-6 py-3 text-[9px] font-black text-slate-500 uppercase tracking-[0.3em] text-right">
                            Weight
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.02]">
                        {data.priceBands
                          .sort((a: any, b: any) => b.revenue - a.revenue)
                          .map((band: PriceBandMetric, idx: number) => {
                            const maxRev = data.priceBands[0]?.revenue || 1;
                            const weight = (band.revenue / maxRev) * 100;
                            return (
                              <tr
                                key={idx}
                                className="group hover:bg-white/[0.02] transition-colors"
                              >
                                <td className="px-6 py-4">
                                  <div className="flex items-center gap-3">
                                    <div className="w-1 h-3 bg-red-600/40 rounded-full group-hover:bg-red-600"></div>
                                    <span className="text-sm font-bold text-slate-300 group-hover:text-white">
                                      {band.name}
                                    </span>
                                  </div>
                                </td>
                                <td className="px-6 py-4 text-right font-mono text-sm text-slate-500">
                                  {formatNumber(band.tickets)}
                                </td>
                                <td className="px-6 py-4 text-right font-black text-white tabular-nums">
                                  {formatCurrency(band.revenue)}
                                </td>
                                <td className="px-6 py-4">
                                  <div className="flex items-center justify-end gap-3">
                                    <div className="w-20 h-1 bg-white/5 rounded-full overflow-hidden">
                                      <div
                                        className="h-full bg-red-600/30 group-hover:bg-red-600/60 transition-all duration-700"
                                        style={{ width: `${weight}%` }}
                                      ></div>
                                    </div>
                                    <span className="text-[9px] font-black text-slate-600 w-8">
                                      {Math.round(weight)}%
                                    </span>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  </div>
                )}

                {activeTab === 'analysis' && <EventTables data={data} />}

                {activeTab === 'forecasting' && (
                  <div className="bg-white/[0.01] rounded-2xl border border-white/5 overflow-hidden">
                    <ForecastingDashboard />
                  </div>
                )}

                {activeTab === 'settings' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {data.shows.map((show: ShowDefinition) => (
                      <div
                        key={show.show_id}
                        className="bg-white/[0.02] p-6 rounded-2xl border border-white/5 relative overflow-hidden group hover:border-red-600/30 transition-all"
                      >
                        <div className="flex justify-between items-start mb-6">
                          <div>
                            <p className="text-[9px] font-black text-red-600 uppercase tracking-widest mb-1">
                              Performance Profile
                            </p>
                            <h3 className="text-xl font-black text-white">
                              {show.show_time}
                            </h3>
                          </div>
                          <button
                            onClick={() => {
                              setEditingShow(show);
                              setIsEditModalOpen(true);
                            }}
                            className="p-3 bg-white/5 text-slate-400 hover:text-white rounded-xl transition-all border border-white/5"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="grid grid-cols-1 gap-3">
                          <div className="flex justify-between items-center p-4 bg-white/[0.01] rounded-xl border border-white/5">
                            <span className="text-[10px] font-black text-slate-600 uppercase tracking-[0.4em] flex items-center gap-3">
                              <ShieldCheck className="w-3.5 h-3.5" /> Production
                              Nut
                            </span>
                            <span className="text-white font-mono font-bold text-base">
                              {formatCurrency(show.production_cost || 0)}
                            </span>
                          </div>
                          <div className="flex justify-between items-center p-4 bg-white/[0.01] rounded-xl border border-white/5">
                            <span className="text-[10px] font-black text-slate-600 uppercase tracking-[0.4em] flex items-center gap-3">
                              <Tag className="w-3.5 h-3.5" /> Status
                            </span>
                            <span className="text-red-600 font-black uppercase tracking-widest text-[10px]">
                              {show.is_archived ? 'Archived' : 'Live'}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>

      <ShowModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        showToEdit={editingShow}
        onSave={handleSaveShow}
        isSaving={isSaving}
      />
      <ExportOptionsModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        onExport={handlePdfExport}
        loading={loadingPdf}
      />
    </div>
  );
};

export default EventPage;
