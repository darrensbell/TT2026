import React from 'react';
import AiCatalogView from './parts/CatalogView';
import ReportModal from './parts/ReportModal';
import AnalysisModal from './parts/AnalysisModal';
import { useAiSuite } from '../../hooks/useAiSuite';

const AiSuitePage: React.FC = () => {
  const {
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
  } = useAiSuite();

  return (
    <>
      <AiCatalogView
        modules={modules}
        onAuthorize={handleAuthorize}
        onView={handleViewReport}
        onOpenAnalysis={handleOpenAnalysisModal}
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
        onClose={handleCloseAnalysisModal}
        onAnalyze={handleDeepAnalysis}
        isAnalyzing={loading}
      />
    </>
  );
};

export default AiSuitePage;
