/*
 * DEPRECATION NOTICE
 * This file is deprecated and will be removed in a future version.
 * Reason: Renamed to AiSuitePage.tsx for clarity and better component description.
 * Date: 2024-08-01
 */
import React, { useState } from 'react';
import AiCatalogView from './parts/CatalogView';
import ReportModal from './parts/ReportModal';
import AnalysisModal from './parts/AnalysisModal';
import {
  AI_MODULE_REGISTRY,
  AIModuleDefinition,
} from '../../services/ai/registry';
import {
  fetchReportData,
  ReportPayload,
} from '../../services/analytics/fetchReportData';
// REMOVED IMPORT: generateDeepAnalysis from analyst.ts
import { getEventSummaries } from '../../services/sales/getDashboardMetrics';
import { processSalesVelocity } from '../../services/sales/getAdvancedMetrics';
import { fetchDailySalesStats } from '../../services/analytics/loader';
import { getAllShows } from '../../services/shows/getShows';

const AiController: React.FC = () => {
  const [modules, setModules] =
    useState<AIModuleDefinition[]>(AI_MODULE_REGISTRY);
  const [selectedModule, setSelectedModule] =
    useState<AIModuleDefinition | null>(null);
  const [reportData, setReportData] = useState<ReportPayload | null>(null);
  const [loading, setLoading] = useState(false);

  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isAnalysisModalOpen, setIsAnalysisModalOpen] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Simulate approval process by updating local state
  const handleAuthorize = (code: string) => {
    setModules((prev) =>
      prev.map((m) => (m.code === code ? { ...m, status: 'ACTIVE' } : m))
    );
  };

  const handleViewReport = async (code: string) => {
    const moduleDef = modules.find((m) => m.code === code);
    if (!moduleDef) return;

    setSelectedModule(moduleDef);
    setIsReportModalOpen(true);
    setLoading(true);
    setReportData(null);

    try {
      const data = await fetchReportData(code);
      setReportData(data);
    } catch (err) {
      console.error('Failed to fetch report:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeepAnalysis = async (query: string): Promise<string> => {
    // Feature temporarily unavailable pending refactor of analyst brain
    return 'Deep analysis module is currently offline for upgrades.';
  };

  const handleCloseReportModal = () => {
    setIsReportModalOpen(false);
    setSelectedModule(null);
    setReportData(null);
  };

  return (
    <>
      <AiCatalogView
        modules={modules}
        onAuthorize={handleAuthorize}
        onView={handleViewReport}
        onOpenAnalysis={() => setIsAnalysisModalOpen(true)}
      />

      <ReportModal
        isOpen={isReportModalOpen}
        onClose={handleCloseReportModal}
        loading={loading}
        data={reportData}
        moduleDef={selectedModule}
      />

      <AnalysisModal
        isOpen={isAnalysisModalOpen}
        onClose={() => setIsAnalysisModalOpen(false)}
        onAnalyze={handleDeepAnalysis}
        isAnalyzing={isAnalyzing}
      />
    </>
  );
};

export default AiController;
