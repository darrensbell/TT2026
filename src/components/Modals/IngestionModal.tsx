// I have read the Governance File
import React, { useState, useEffect } from 'react';
import {
  X,
  Upload,
  ShieldCheck,
  Sparkles,
  Loader2,
  ShieldAlert,
} from 'lucide-react';
import {
  uploadSalesCsv,
  processRawCsvText,
} from '../../services/ingestion/uploadSalesCsv';
import {
  generateHeaderFingerprint,
  findTemplateByFingerprint,
  saveTemplate,
} from '../../services/ingestion/helpers/templateService';
import { suggestMappings } from '../../services/ingestion/helpers/mappingAi';
import {
  REQUIRED_HEADERS,
  ALL_SUPPORTED_HEADERS,
  checkHeaders,
} from '../../services/ingestion/helpers/rowProcessor';
import ShowOnboardingModal from './ShowOnboardingModal';
import { MissingShowDefinition } from '../../types';
import { CortexEngine } from '../../ai/cortex/engine';
import Papa from 'papaparse';

import UploadStep from './Ingestion/parts/UploadStep';
import PasteStep from './Ingestion/parts/PasteStep';
import MappingStep from './Ingestion/parts/MappingStep';
import SuccessStep from './Ingestion/parts/SuccessStep';
import RecentActivityList from './Ingestion/parts/RecentActivityList';
import PreviewStep from './Ingestion/parts/PreviewStep';

type Tab = 'upload' | 'paste';

// CORE PROTOCOL: LOCKED VENUES
// These mappings are verified and immutable to prevent breaking the primary data pipeline.
const LOCKED_VENUES = ['LW Theatres', 'LWT', 'Spektrix Standard'];

const IngestionModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onIngestionComplete?: () => void;
}> = ({ isOpen, onClose, onIngestionComplete }) => {
  const [activeTab, setActiveTab] = useState<Tab>('upload');
  const [files, setFiles] = useState<File[]>([]);
  const [status, setStatus] = useState<
    'idle' | 'analyzing' | 'preview' | 'uploading' | 'success' | 'error'
  >('idle');

  const [isMapping, setIsMapping] = useState(false);
  const [foundHeaders, setFoundHeaders] = useState<string[]>([]);
  const [currentFingerprint, setCurrentFingerprint] = useState<string | null>(
    null
  );
  const [aiSuggestions, setAiSuggestions] = useState<Record<string, string>>(
    {}
  );

  const [detectedVenue, setDetectedVenue] = useState<string | null>(null);
  const [isDetectedVenueLocked, setIsDetectedVenueLocked] = useState(false);

  const [pendingQueue, setPendingQueue] = useState<(File | string)[]>([]);
  const [batchResults, setBatchResults] = useState<any[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [progressMsg, setProgressMsg] = useState('');
  const [previewRows, setPreviewRows] = useState<any[]>([]);
  const [previewCount, setPreviewCount] = useState(0);
  const [missingDefinitions, setMissingDefinitions] = useState<
    MissingShowDefinition[]
  >([]);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);

  useEffect(() => {
    const handleRemoteTrigger = (e: any) => {
      const file = e.detail?.file;
      if (file) {
        handleFilesSelect([file]);
      }
    };
    window.addEventListener('trigger-ingestion', handleRemoteTrigger);
    return () =>
      window.removeEventListener('trigger-ingestion', handleRemoteTrigger);
  }, []);

  const handleClose = () => {
    setFiles([]);
    setPendingQueue([]);
    setStatus('idle');
    setBatchResults([]);
    setErrorMsg(null);
    setMissingDefinitions([]);
    setIsMapping(false);
    setDetectedVenue(null);
    setIsDetectedVenueLocked(false);
    onClose();
  };

  const analyzeFileHeaders = async (fileContent: string) => {
    setStatus('analyzing');
    setProgressMsg('Scanning header fingerprint...');

    Papa.parse(fileContent, {
      header: true,
      preview: 5,
      skipEmptyLines: 'greedy',
      transformHeader: (h) =>
        h
          .trim()
          .replace(/^\ufeff/, '')
          .replace(/[\u200B-\u200D\uFEFF]/g, ''),
      complete: async (results) => {
        const headers = results.meta.fields || [];
        setFoundHeaders(headers);

        const fingerprint = await generateHeaderFingerprint(headers);
        setCurrentFingerprint(fingerprint);

        const existingTemplate = await findTemplateByFingerprint(fingerprint);
        const missingRequired = checkHeaders(headers);
        const isNativeMatch = missingRequired.length === 0;

        if (existingTemplate || isNativeMatch) {
          if (isNativeMatch && !existingTemplate) {
            setDetectedVenue('Standard Format');
            setIsDetectedVenueLocked(false);
            const identityMap = Object.fromEntries(
              ALL_SUPPORTED_HEADERS.filter((h) => headers.includes(h)).map(
                (h) => [h, h]
              )
            );
            setAiSuggestions(identityMap);
          } else if (existingTemplate) {
            setDetectedVenue(existingTemplate.venue_name);
            setIsDetectedVenueLocked(
              LOCKED_VENUES.includes(existingTemplate.venue_name)
            );
            setAiSuggestions(existingTemplate.column_mapping);
          }
          setPreviewRows(results.data);
          setPreviewCount(100);
          setStatus('preview');
        } else {
          setProgressMsg('New format detected. AI is suggesting mapping...');
          const suggestions = await suggestMappings(headers);
          setAiSuggestions(suggestions);
          setIsMapping(true);
          setStatus('idle');
        }
      },
    });
  };

  const handleFilesSelect = async (selectedFiles: File[]) => {
    if (selectedFiles.length === 0) return;
    setFiles(selectedFiles);
    setPendingQueue(selectedFiles);
    const content = await selectedFiles[0].text();
    analyzeFileHeaders(content);
  };

  const handlePasteProcess = (text: string) => {
    setPendingQueue([text]);
    analyzeFileHeaders(text);
  };

  const handleCommitUpload = async (
    mapping?: Record<string, string>,
    venueName?: string
  ) => {
    // SECURITY GUARD: Prevent overwriting locked venue templates
    if (
      mapping &&
      venueName &&
      currentFingerprint &&
      venueName !== 'Standard Format'
    ) {
      if (LOCKED_VENUES.includes(venueName)) {
        const existing = await findTemplateByFingerprint(currentFingerprint);
        if (existing && existing.venue_name === venueName) {
          console.log(
            `Protected template '${venueName}' found. Skipping upsert to preserve integrity.`
          );
        } else {
          await saveTemplate({
            venue_name: venueName,
            header_fingerprint: currentFingerprint,
            column_mapping: mapping,
          });
        }
      } else {
        await saveTemplate({
          venue_name: venueName,
          header_fingerprint: currentFingerprint,
          column_mapping: mapping,
        });
      }
      setDetectedVenue(venueName);
    }

    const finalMapping = mapping || aiSuggestions;
    const finalVenue = detectedVenue || venueName || 'Standard';
    setStatus('uploading');

    const results: any[] = [];
    const allMissing: MissingShowDefinition[] = [];

    for (let i = 0; i < pendingQueue.length; i++) {
      const item = pendingQueue[i];
      const name = item instanceof File ? item.name : 'Clipboard Data';
      setProgressMsg(`Processing ${i + 1} of ${pendingQueue.length}: ${name}`);

      try {
        const res =
          item instanceof File
            ? await uploadSalesCsv(item, finalMapping, finalVenue)
            : await processRawCsvText(item as string, finalMapping, finalVenue);

        results.push({
          fileName: name,
          status: 'success',
          message: res.message,
        });
        if (res.missingDefinitions) allMissing.push(...res.missingDefinitions);
      } catch (err: any) {
        results.push({ fileName: name, status: 'error', message: err.message });
      }
    }

    setBatchResults(results);
    setMissingDefinitions(allMissing);

    if (results.some((r) => r.status === 'success')) {
      setProgressMsg('Running Cortex Pattern Recognition...');
      await CortexEngine.runLearningCycle(undefined, (msg) =>
        setProgressMsg(msg)
      );
      setStatus('success');
      if (allMissing.length > 0) setIsOnboardingOpen(true);
      else if (onIngestionComplete) onIngestionComplete();
    } else {
      setStatus('error');
      setErrorMsg('All files in batch failed to import.');
    }
  };

  if (isOnboardingOpen) {
    return (
      <ShowOnboardingModal
        isOpen={isOnboardingOpen}
        onClose={() => setIsOnboardingOpen(false)}
        missingItems={missingDefinitions}
        onComplete={() => {
          setIsOnboardingOpen(false);
          if (onIngestionComplete) onIngestionComplete();
        }}
      />
    );
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity"
        onClick={handleClose}
      />
      <div className="relative bg-slate-900 w-full max-w-md rounded-xl shadow-2xl overflow-hidden border border-white/10">
        <div className="px-6 py-4 border-b border-white/10 flex justify-between items-center bg-slate-800/50">
          <h3 className="font-semibold text-white flex items-center gap-2">
            <Upload className="w-4 h-4 text-indigo-400" />
            Import Center
          </h3>
          <button
            onClick={handleClose}
            className="text-slate-400 hover:text-white transition-colors p-1 rounded-md"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 bg-slate-900 min-h-[400px] flex flex-col relative">
          {detectedVenue && status !== 'success' && (
            <div className="absolute top-2 right-6">
              <div
                className={`flex items-center gap-1.5 px-2 py-1 rounded-lg border transition-all ${isDetectedVenueLocked ? 'bg-indigo-500/20 border-indigo-500/40' : 'bg-emerald-500/10 border-emerald-500/20'}`}
              >
                {isDetectedVenueLocked ? (
                  <ShieldCheck className="w-3 h-3 text-indigo-400" />
                ) : (
                  <ShieldCheck className="w-3 h-3 text-emerald-400" />
                )}
                <span
                  className={`text-[9px] font-black uppercase tracking-widest ${isDetectedVenueLocked ? 'text-indigo-400' : 'text-emerald-400'}`}
                >
                  {isDetectedVenueLocked ? 'Core Protocol' : 'Venue Recognized'}
                  : {detectedVenue}
                </span>
              </div>
            </div>
          )}

          {status === 'analyzing' ? (
            <div className="text-center py-12 flex-1 flex flex-col justify-center items-center">
              <div className="relative mb-6">
                <div className="w-16 h-16 border-4 border-indigo-500/20 rounded-full animate-spin border-t-indigo-500"></div>
                <Sparkles className="absolute inset-0 m-auto w-6 h-6 text-indigo-400 animate-pulse" />
              </div>
              <h4 className="text-lg font-bold text-white mb-2">
                Analyzing Headers
              </h4>
              <p className="text-sm text-slate-400">{progressMsg}</p>
            </div>
          ) : isMapping ? (
            <MappingStep
              foundHeaders={foundHeaders}
              initialMapping={aiSuggestions}
              lockedVenues={LOCKED_VENUES}
              onConfirm={(map, venue) => handleCommitUpload(map, venue)}
              onCancel={() => {
                setIsMapping(false);
                setStatus('idle');
              }}
            />
          ) : status === 'uploading' ? (
            <div className="text-center py-12 flex-1 flex flex-col justify-center items-center">
              <Loader2 className="w-12 h-12 text-indigo-500 animate-spin mb-4" />
              <h4 className="text-lg font-bold text-white">Batch Processing</h4>
              <p className="text-sm text-slate-400">{progressMsg}</p>
            </div>
          ) : status === 'success' ? (
            <SuccessStep
              batchResults={batchResults}
              missingDefinitions={missingDefinitions}
              onClose={handleClose}
              onStartOnboarding={() => setIsOnboardingOpen(true)}
            />
          ) : status === 'preview' ? (
            <PreviewStep
              previewData={previewRows}
              totalRows={previewCount}
              fileCount={pendingQueue.length}
              onCommit={() => handleCommitUpload()}
              onCancel={() => setStatus('idle')}
            />
          ) : (
            <>
              <div className="flex bg-slate-800/50 p-1 rounded-lg border border-white/5 mb-2">
                <button
                  onClick={() => setActiveTab('upload')}
                  className={`flex-1 py-2 text-xs font-bold rounded-md transition-all ${activeTab === 'upload' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}
                >
                  File Upload
                </button>
                <button
                  onClick={() => setActiveTab('paste')}
                  className={`flex-1 py-2 text-xs font-bold rounded-md transition-all ${activeTab === 'paste' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}
                >
                  Paste Data
                </button>
              </div>
              <div className="flex-1">
                {activeTab === 'upload' ? (
                  <>
                    <UploadStep
                      files={files}
                      status={status === 'error' ? 'error' : 'idle'}
                      errorMsg={errorMsg}
                      onFilesSelect={handleFilesSelect}
                      onRemoveFile={(idx) =>
                        setFiles((prev) => prev.filter((_, i) => i !== idx))
                      }
                      onUpload={() => {}}
                    />
                    <RecentActivityList />
                  </>
                ) : (
                  <PasteStep onProcess={handlePasteProcess} />
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default IngestionModal;
