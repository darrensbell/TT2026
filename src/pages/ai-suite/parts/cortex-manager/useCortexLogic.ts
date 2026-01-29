import { useState, useEffect, useCallback } from 'react';
import { CortexEngine } from '../../../../ai/cortex/engine';
import { generateCortexReport } from '../../../../ai/cortex/analyst';
import { LearningResult, CortexPattern } from '../../../../ai/cortex/types';

export const useCortexLogic = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [processedCount, setProcessedCount] = useState(0);
  const [results, setResults] = useState<LearningResult[]>([]);

  // Persistence State
  const [savedPatterns, setSavedPatterns] = useState<CortexPattern[]>([]);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  // Report State
  const [report, setReport] = useState<string | null>(null);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);

  // Load existing memory on mount
  const loadMemory = useCallback(async () => {
    try {
      const patterns = await CortexEngine.getSavedPatterns();
      setSavedPatterns(patterns);

      if (patterns.length > 0) {
        const sorted = [...patterns].sort(
          (a, b) =>
            new Date(b.last_updated || 0).getTime() -
            new Date(a.last_updated || 0).getTime()
        );
        if (sorted[0].last_updated) {
          setLastUpdated(new Date(sorted[0].last_updated));
        }
      }
    } catch (e) {
      console.error('Failed to load memory:', e);
    }
  }, []);

  useEffect(() => {
    loadMemory();
  }, [loadMemory]);

  const handleRunLearning = async () => {
    setIsRunning(true);
    setProcessedCount(0);
    setResults([]);
    setReport(null);
    setStatusMsg('Initializing Deep Scan...');

    try {
      const res = await CortexEngine.runLearningCycle(
        undefined,
        (msg, count) => {
          setStatusMsg(msg);
          if (count !== undefined) setProcessedCount(count);
        }
      );
      setResults(res);
      await loadMemory();
    } catch (e: any) {
      console.error(e);
      setStatusMsg(`Critical System Error: ${e.message}`);
    } finally {
      setIsRunning(false);
      setStatusMsg('Standby');
    }
  };

  const handleGenerateReport = async () => {
    if (savedPatterns.length === 0) return;
    setIsGeneratingReport(true);
    try {
      const text = await generateCortexReport(savedPatterns);
      setReport(text);
    } catch (e) {
      console.error(e);
    } finally {
      setIsGeneratingReport(false);
    }
  };

  return {
    isRunning,
    statusMsg,
    processedCount,
    results,
    savedPatterns,
    lastUpdated,
    report,
    isGeneratingReport,
    handleRunLearning,
    handleGenerateReport,
  };
};
