import { useState, useCallback } from 'react';
import {
  AI_MODULE_REGISTRY,
  AIModuleDefinition,
} from '../services/ai/registry';
import {
  fetchReportData,
  ReportPayload,
} from '../services/analytics/fetchReportData';

export const useAiSuite = () => {
  const [modules, setModules] =
    useState<AIModuleDefinition[]>(AI_MODULE_REGISTRY);
  const [selectedModule, setSelectedModule] =
    useState<AIModuleDefinition | null>(null);
  const [reportData, setReportData] = useState<ReportPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isAnalysisModalOpen, setIsAnalysisModalOpen] = useState(false);

  const handleAuthorize = useCallback((code: string) => {
    setModules((prev) =>
      prev.map((m) => (m.code === code ? { ...m, status: 'ACTIVE' } : m))
    );
  }, []);

  const handleViewReport = useCallback(
    async (code: string) => {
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
    },
    [modules]
  );

  const handleDeepAnalysis = useCallback(
    async (query: string): Promise<string> => {
      // Feature temporarily unavailable pending refactor of analyst brain
      return 'Deep analysis module is currently offline for upgrades.';
    },
    []
  );

  const handleCloseReportModal = useCallback(() => {
    setIsReportModalOpen(false);
    setSelectedModule(null);
    setReportData(null);
  }, []);

  const handleOpenAnalysisModal = useCallback(() => {
    setIsAnalysisModalOpen(true);
  }, []);

  const handleCloseAnalysisModal = useCallback(() => {
    setIsAnalysisModalOpen(false);
  }, []);

  return {
    modules,
    selectedModule,
    reportData,
    loading,
    isReportModalOpen,
    isAnalysisModalOpen,
    handleAuthorize,
    handleViewReport,
    handleDeepAnalysis,
    handleCloseReportModal,
    handleOpenAnalysisModal,
    handleCloseAnalysisModal,
  };
};
