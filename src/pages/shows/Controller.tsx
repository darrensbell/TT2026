import React, { useEffect, useState, useCallback } from 'react';
import ShowsView from './parts/ShowsView';
import AutopsyReportModal from '../vault/modals/AutopsyReportModal';
import { getAllShows } from '../../services/shows/getShows';
import { saveShow, deleteShow } from '../../services/shows/manageShows';
import { ShowDefinition } from '../../types';
import {
  getVaultStats,
  getVaultKPIs,
  VaultStats,
  VaultKPIs,
} from '../../services/vault/vaultService';
import {
  getAutopsy,
  runAutopsy,
  AutopsyReport,
} from '../../services/vault/autopsyService';
import { getDailySalesForEvent } from '../../services/sales/getForecastingData';

const ShowsController: React.FC = () => {
  const [shows, setShows] = useState<ShowDefinition[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Vault / Archive Stats
  const [vaultStats, setVaultStats] = useState<VaultStats[]>([]);
  const [vaultKpis, setVaultKpis] = useState<VaultKPIs | null>(null);

  // Autopsy State
  const [isAutopsyOpen, setIsAutopsyOpen] = useState(false);
  const [autopsyLoading, setAutopsyLoading] = useState(false);
  const [currentReport, setCurrentReport] = useState<AutopsyReport | null>(
    null
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [showsData, vStats, vKpis] = await Promise.all([
        getAllShows(),
        getVaultStats(),
        getVaultKPIs(),
      ]);

      setShows(
        showsData.sort((a, b) => a.event_name.localeCompare(b.event_name))
      );
      setVaultStats(vStats);
      setVaultKpis(vKpis);
    } catch (error: any) {
      console.error('Failed to load shows data', error);
      setError(error.message || 'Failed to load shows');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSave = async (showData: Partial<ShowDefinition>) => {
    await saveShow(showData);
    loadData();
  };

  const handleDelete = async (showId: string) => {
    await deleteShow(showId);
    loadData();
  };

  const handleViewAutopsy = async (eventName: string) => {
    setIsAutopsyOpen(true);
    setAutopsyLoading(true);
    setCurrentReport(null);

    try {
      // 1. Try to get existing autopsy
      const existing = await getAutopsy(eventName);

      if (existing) {
        setCurrentReport(existing);
      } else {
        // 2. Generate new if not found
        const dailyHistory = await getDailySalesForEvent(eventName);
        const showDefs = shows.filter((s) => s.event_name === eventName);

        // Sum capacities/targets
        const totalCapacity = showDefs.reduce(
          (acc, s) => acc + (Number(s.venue_total_capacity) || 0),
          0
        );
        const totalTarget = showDefs.reduce(
          (acc, s) => acc + (Number(s.revenue_target) || 0),
          0
        );

        // Fallback potential
        const maxRev = dailyHistory.reduce(
          (acc, d) => acc + d.daily_revenue,
          0
        );
        const potential = totalTarget > 0 ? totalTarget : maxRev * 1.1;

        const newReport = await runAutopsy(
          eventName,
          dailyHistory,
          totalCapacity,
          potential
        );
        setCurrentReport(newReport);
      }
    } catch (e) {
      console.error('Autopsy error:', e);
    } finally {
      setAutopsyLoading(false);
    }
  };

  return (
    <>
      <ShowsView
        shows={shows}
        loading={loading}
        error={error}
        onRefresh={loadData}
        onSave={handleSave}
        onDelete={handleDelete}
        vaultStats={vaultStats}
        vaultKpis={vaultKpis}
        onViewAutopsy={handleViewAutopsy}
      />

      <AutopsyReportModal
        isOpen={isAutopsyOpen}
        onClose={() => setIsAutopsyOpen(false)}
        report={currentReport}
        loading={autopsyLoading}
      />
    </>
  );
};

export default ShowsController;
