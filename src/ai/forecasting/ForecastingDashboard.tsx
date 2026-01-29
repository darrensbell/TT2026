import React, { useEffect } from 'react';
import * as RRD from 'react-router-dom';
import Header from '../../components/Layout/Header';
import ForecastingChart from './ForecastingChart';
import { useForecasting } from './hooks/useForecasting';
import { ForecastingControls } from './components/ForecastingControls';
import MetadataPanel from './components/MetadataPanel';
import AiReasoningPanel from './components/AiReasoningPanel';
import { ForecastingEmptyState, ForecastingLoadingState } from './components/ForecastingStates';

const { useParams, useNavigate, useLocation } = RRD as any;

const ForecastingDashboard: React.FC = () => {
  const { eventName } = useParams() as { eventName: string };
  const location = useLocation();
  const navigate = useNavigate();
  
  // Detect if we are embedded in an event page or a standalone page
  const isEmbedded = location.pathname.includes('/event/');

  const {
    allEventNames,
    isLoadingShows,
    loading,
    forecastData,
    aiReasoning,
    targetRevenueInfo,
    forecastDates,
    metadata,
    setMetadata,
    showMetadataForm,
    setShowMetadataForm,
    runForecast,
    refreshSimulations,
    scenarioFactor,
    setScenarioFactor,
    maxRevenue
  } = useForecasting(eventName);

  useEffect(() => {
    if (eventName) runForecast();
  }, [eventName, scenarioFactor]); 

  const handleEventChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
     if (e.target.value) navigate(`/ai-forecasting/${encodeURIComponent(e.target.value)}`);
  };

  const handleMetadataSave = (newMeta: any) => {
    setMetadata(newMeta);
    setShowMetadataForm(false);
    runForecast();
  };

  const content = (
    <div className="space-y-6 animate-in fade-in duration-500">
      <ForecastingControls 
        eventName={eventName}
        allEventNames={allEventNames}
        isLoadingShows={isLoadingShows}
        onEventChange={handleEventChange}
        loading={loading}
        onRunForecast={runForecast}
        targetInfo={targetRevenueInfo}
        forecastDates={forecastDates}
        metadata={metadata}
        onOpenMetadata={() => setShowMetadataForm(true)}
        scenarioFactor={scenarioFactor}
        setScenarioFactor={setScenarioFactor}
        hideSelector={isEmbedded}
      />

      {showMetadataForm && (
        <MetadataPanel 
          eventName={eventName}
          currentMeta={metadata}
          onSave={handleMetadataSave}
        />
      )}

      {loading ? <ForecastingLoadingState /> : (
        <>
          <ForecastingChart 
            data={forecastData} 
            eventName={decodeURIComponent(eventName)} 
            openingDate={forecastDates.opening}
            onRefreshSimulations={refreshSimulations}
            maxRevenue={maxRevenue}
          />
          <AiReasoningPanel reasoning={aiReasoning} />
        </>
      )}
    </div>
  );

  if (isEmbedded) return <div className="p-8">{eventName ? content : <ForecastingEmptyState />}</div>;

  return (
    <div className="h-full flex flex-col bg-transparent font-sans">
      <Header />
      <main className="flex-1 overflow-y-auto p-8">
         <div className="max-w-[1600px] mx-auto">
            {!eventName ? <ForecastingEmptyState /> : content}
         </div>
      </main>
    </div>
  );
};

export default ForecastingDashboard;