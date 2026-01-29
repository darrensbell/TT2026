import React, { useCallback, useState, useEffect, useMemo } from 'react';
import DashboardView from './parts/DashboardView';
import { useDashboardData } from './hooks/useDashboardData';
import ShowOnboardingModal from '../../components/Modals/ShowOnboardingModal';
import { toggleEventFavorite } from '../../services/home/homeService';
import { requestCache } from '../../services/requestCache';
import { DashboardData } from '../../types';

const DashboardController: React.FC = () => {
  const {
    data,
    state,
    error,
    timeRange,
    setTimeRange,
    includeArchived,
    setIncludeArchived,
    handleRefresh,
    loadData,
    ghostShows,
    showOnboarding,
    setShowOnboarding,
    setGhostShows,
  } = useDashboardData();

  const handleOnboardingComplete = () => {
    setShowOnboarding(false);
    setGhostShows([]);
    handleRefresh();
  };

  const handlePin = useCallback(
    async (eventName: string, currentStatus: boolean) => {
      try {
        await toggleEventFavorite(eventName, !currentStatus);
        requestCache.clear();
        loadData(true);
      } catch (e) {
        console.error(e);
      }
    },
    [loadData]
  );

  return (
    <>
      <DashboardView
        data={data as any}
        state={state}
        error={error}
        timeRange={timeRange}
        onTimeRangeChange={setTimeRange}
        includeArchived={includeArchived}
        onToggleArchived={() => setIncludeArchived(!includeArchived)}
        onRetry={() => loadData(false)}
        onRefresh={handleRefresh}
        ghostShows={ghostShows}
        onFixGhosts={() => setShowOnboarding(true)}
      />

      <ShowOnboardingModal
        isOpen={showOnboarding}
        onClose={() => setShowOnboarding(false)}
        missingItems={ghostShows}
        onComplete={handleOnboardingComplete}
      />
    </>
  );
};

export default DashboardController;
