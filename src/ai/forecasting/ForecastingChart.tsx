import React, { useMemo, useState } from 'react';
import { ResponsiveContainer } from 'recharts';
import { ForecastPoint } from './types';
import GlassCard from '../../components/UI/GlassCard';
import { useChartData } from './hooks/useChartData';
import { RotateCw, LayoutTemplate, ZoomIn, Zap } from 'lucide-react';
import RiskView from './charts/RiskView';
import OverviewView from './charts/OverviewView';

interface Props {
  data: ForecastPoint[];
  openingDate?: Date | null;
  onRefreshSimulations?: () => void;
  maxRevenue?: number;
}

export interface Milestone {
  date: string;
  label: string;
  snappedDate?: string;
}

const ForecastingChart: React.FC<Props> = ({
  data,
  openingDate,
  onRefreshSimulations,
  maxRevenue,
}) => {
  const { granularity, setGranularity, safeData } = useChartData(data);
  const [showSimulations, setShowSimulations] = useState(false);
  const [viewMode, setViewMode] = useState<'overview' | 'risk'>('overview');
  const today = new Date().toISOString().split('T')[0];

  // Prepare Data for Visualization (Need this first to snap milestones)
  const processedData = useMemo(() => {
    return safeData.map((pt) => {
      const isFuture = pt.mc_p50 !== null && pt.mc_p50 !== undefined;
      const isHistory = pt.cumulative_actual !== null;

      const riskLine = isHistory ? pt.cumulative_actual : pt.mc_p50;

      const riskRange = isFuture
        ? [pt.mc_p10, pt.mc_p90]
        : isHistory
          ? [pt.cumulative_actual, pt.cumulative_actual]
          : null;

      return {
        ...pt,
        mc_range: pt.mc_p10 && pt.mc_p90 ? [pt.mc_p10, pt.mc_p90] : null,
        risk_line: riskLine,
        risk_range: riskRange,
        ai_upper: pt.plot_ai ? pt.plot_ai * 1.1 : null,
        ai_lower: pt.plot_ai ? pt.plot_ai * 0.9 : null,
      };
    });
  }, [safeData]);

  // Calculate T-Minus Milestones with Snapping
  const milestones = useMemo<Milestone[]>(() => {
    if (!openingDate) return [];

    // Key milestones in reverse chronological order
    const offsets = [7, 14, 28, 60, 90, 120, 150, 180, 270, 365];

    // Get all available dates in the current chart view
    const availableDates = processedData.map((d) => d.date).sort();

    return offsets.map((days) => {
      const d = new Date(openingDate);
      d.setDate(d.getDate() - days);
      const targetIso = d.toISOString().split('T')[0];

      // Find nearest available date in the dataset (Snapping)
      let snappedDate = targetIso;

      if (availableDates.length > 0) {
        const closest = availableDates.reduce((prev, curr) => {
          return Math.abs(
            new Date(curr).getTime() - new Date(targetIso).getTime()
          ) < Math.abs(new Date(prev).getTime() - new Date(targetIso).getTime())
            ? curr
            : prev;
        });

        // Always snap to closest data point.
        // This ensures the ReferenceLine has a valid X-Axis key to latch onto,
        // even if the exact date is missing from the dataset.
        snappedDate = closest;
      }

      return {
        date: targetIso,
        snappedDate,
        label: `T-${days}`,
      };
    });
  }, [openingDate, processedData, granularity]);

  // Filter data for Risk View to auto-zoom
  const riskData = useMemo(() => {
    return processedData.filter((d) => d.risk_line !== null);
  }, [processedData]);

  const handleToggleSimulations = () => {
    const newState = !showSimulations;
    setShowSimulations(newState);
    setViewMode(newState ? 'risk' : 'overview');
  };

  return (
    // Fixed: GlassCard does not have a 'gradientBorder' prop
    <GlassCard className="p-6">
      <div className="flex flex-col md:flex-row justify-between items-end md:items-center mb-6 gap-4">
        <div>
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            {viewMode === 'risk'
              ? 'Risk Analysis (Monte Carlo)'
              : 'Revenue Forecast (£)'}
            {showSimulations && viewMode === 'overview' && (
              <span className="text-[10px] bg-purple-500/10 text-purple-500 px-2 py-0.5 rounded border border-purple-500/20 font-mono animate-in fade-in">
                SIM ACTIVE
              </span>
            )}
          </h3>
          <p className="text-sm text-slate-500">
            {viewMode === 'risk'
              ? 'Linear Scale • Probabilistic Range'
              : 'Log Scale • Actual vs. Required'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {showSimulations && (
            <div className="flex bg-slate-800 p-1 rounded-lg border border-slate-700">
              <button
                onClick={() => setViewMode('overview')}
                className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all flex items-center gap-2 ${viewMode === 'overview' ? 'bg-indigo-600 text-white shadow' : 'text-slate-500 hover:text-white'}`}
              >
                <LayoutTemplate className="w-3 h-3" /> Overview
              </button>
              <button
                onClick={() => setViewMode('risk')}
                className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all flex items-center gap-2 ${viewMode === 'risk' ? 'bg-purple-600 text-white shadow' : 'text-slate-500 hover:text-white'}`}
              >
                <ZoomIn className="w-3 h-3" /> Risk Cone
              </button>
            </div>
          )}

          {showSimulations && onRefreshSimulations && (
            <button
              onClick={onRefreshSimulations}
              className="p-1.5 bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg border border-white/5 shadow-sm"
            >
              <RotateCw className="w-4 h-4" />
            </button>
          )}

          <button
            onClick={handleToggleSimulations}
            className={`flex items-center gap-2 px-3 py-1.5 text-xs font-bold rounded-lg border transition-all ${showSimulations ? 'bg-purple-600 text-white border-purple-500 shadow-[0_0_15px_rgba(168,85,247,0.4)]' : 'bg-slate-900 border-slate-700 text-slate-500 hover:text-white'}`}
          >
            <Zap className="w-3 h-3" />
            {showSimulations ? 'Hide' : 'Run Simulations'}
          </button>

          <div className="flex items-center bg-slate-800 p-1 rounded-lg border border-slate-700">
            {(['day', 'week', 'month'] as const).map((g) => (
              <button
                key={g}
                onClick={() => setGranularity(g)}
                className={`px-3 py-1 text-xs font-bold rounded-md transition-all capitalize ${granularity === g ? 'bg-indigo-600 text-white shadow' : 'text-slate-500 hover:text-white'}`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="h-[400px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          {viewMode === 'risk' ? (
            <RiskView
              data={riskData}
              today={today}
              granularity={granularity}
              milestones={milestones}
            />
          ) : (
            <OverviewView
              data={processedData}
              today={today}
              granularity={granularity}
              showSimulations={showSimulations}
              milestones={milestones}
              maxRevenue={maxRevenue} // Passed down
            />
          )}
        </ResponsiveContainer>
      </div>
    </GlassCard>
  );
};

export default ForecastingChart;
