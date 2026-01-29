import React, { useEffect, useState } from 'react';
import VaultDashboard from './parts/VaultDashboard';
import AutopsyReportModal from './modals/AutopsyReportModal';
import {
  getVaultStats,
  getVaultKPIs,
  getArchivedShows,
  VaultStats,
  VaultKPIs,
} from '../../services/vault/vaultService';
import {
  getAutopsy,
  runAutopsy,
  AutopsyReport,
} from '../../services/vault/autopsyService';
import { getDailySalesForEvent } from '../../services/sales/getForecastingData';
import { ShowDefinition } from '../../types';

const VaultController: React.FC = () => {
  const [stats, setStats] = useState<VaultStats[]>([]);
  const [kpis, setKpis] = useState<VaultKPIs | null>(null);
  const [archivedShows, setArchivedShows] = useState<ShowDefinition[]>([]);
  const [loading, setLoading] = useState(true);

  // Autopsy State
  const [isAutopsyOpen, setIsAutopsyOpen] = useState(false);
  const [autopsyLoading, setAutopsyLoading] = useState(false);
  const [currentReport, setCurrentReport] = useState<AutopsyReport | null>(
    null
  );

  useEffect(() => {
    const load = async () => {
      try {
        const [s, k, shows] = await Promise.all([
          getVaultStats(),
          getVaultKPIs(),
          getArchivedShows(),
        ]);
        setStats(s);
        setKpis(k);
        setArchivedShows(shows);
      } catch (e) {
        console.error('Failed to load Vault', e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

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
        // Need to fetch data first to feed the AI
        const dailyHistory = await getDailySalesForEvent(eventName);
        const showDefs = archivedShows.filter(
          (s) => s.event_name === eventName
        );

        // Sum capacities/targets if multiple entries (e.g. Matinee + Evening)
        const totalCapacity = showDefs.reduce(
          (acc, s) => acc + (Number(s.venue_total_capacity) || 0),
          0
        );
        const totalTarget = showDefs.reduce(
          (acc, s) => acc + (Number(s.revenue_target) || 0),
          0
        );

        // Calculate max potential based on target (or estimate if target is 0)
        // Fallback: If target is 0, estimate based on max observed revenue * 1.2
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
      <VaultDashboard
        loading={loading}
        stats={stats}
        kpis={kpis}
        shows={archivedShows}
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

export default VaultController;
