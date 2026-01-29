import React, { useState } from 'react';
import {
  X,
  FileText,
  Target,
  TrendingUp,
  Tag,
  AlertTriangle,
  CheckCircle2,
  Shield,
} from 'lucide-react';
import {
  AutopsyReport,
  verifyLesson,
} from '../../../services/vault/autopsyService';
import { formatCurrency } from '../../../utils/currency';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  report: AutopsyReport | null;
  loading: boolean;
}

const AutopsyReportModal: React.FC<Props> = ({
  isOpen,
  onClose,
  report,
  loading,
}) => {
  const [localLessons, setLocalLessons] = useState<any[]>([]);

  React.useEffect(() => {
    if (report) {
      setLocalLessons(report.lessons);
    }
  }, [report]);

  const handleVerify = async (id: string, currentStatus: boolean) => {
    try {
      setLocalLessons((prev) =>
        prev.map((l) =>
          l.id === id ? { ...l, is_verified: !currentStatus } : l
        )
      );
      await verifyLesson(id, !currentStatus);
    } catch (e) {
      console.error('Verification failed', e);
      setLocalLessons((prev) =>
        prev.map((l) =>
          l.id === id ? { ...l, is_verified: currentStatus } : l
        )
      );
    }
  };

  if (!isOpen) return null;

  const getGradeColor = (grade: string) => {
    if (grade.startsWith('A'))
      return 'text-emerald-400 border-emerald-500/50 bg-emerald-500/10';
    if (grade.startsWith('B'))
      return 'text-indigo-400 border-indigo-500/50 bg-indigo-500/10';
    if (grade.startsWith('C'))
      return 'text-amber-400 border-amber-500/50 bg-amber-500/10';
    return 'text-red-500 border-red-500/50 bg-red-500/10';
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-slate-950/90 backdrop-blur-md transition-opacity"
        onClick={onClose}
      />

      <div className="relative bg-[#0f172a] border border-slate-700 w-full max-w-2xl rounded-sm shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in duration-300 font-mono">
        <div className="bg-slate-900 px-6 py-4 border-b border-slate-700 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-slate-800 border border-slate-600 rounded-sm text-slate-400">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-200 uppercase tracking-widest">
                Autopsy Report
              </h2>
              <p className="text-[10px] text-slate-500 uppercase">
                Vault Reference:{' '}
                {report?.event_name
                  ? report.event_name.substring(0, 12).toUpperCase()
                  : 'UNKNOWN'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-500 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8 relative">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-64 space-y-4">
              <div className="w-16 h-16 border-4 border-slate-700 border-t-indigo-500 rounded-full animate-spin"></div>
              <p className="text-indigo-400 text-xs uppercase tracking-widest animate-pulse">
                Analyzing Production Data...
              </p>
            </div>
          ) : report ? (
            <>
              <div className="flex flex-col md:flex-row gap-8 mb-8">
                <div
                  className={`flex-shrink-0 w-32 h-32 flex items-center justify-center border-4 rounded-full text-5xl font-black ${getGradeColor(report.grade)} rotate-[-12deg] shadow-xl`}
                >
                  {report.grade}
                </div>

                <div className="flex-1 space-y-4">
                  <div className="bg-slate-800/50 p-4 border-l-2 border-indigo-500 rounded-r-lg">
                    <p className="text-xs text-indigo-400 font-bold uppercase mb-2">
                      Coroner&apos;s Verdict
                    </p>
                    <p className="text-slate-300 text-sm leading-relaxed">
                      &quot;{report.summary}&quot;
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-900 p-3 rounded border border-slate-700">
                      <p className="text-[10px] text-slate-500 uppercase">
                        Captured
                      </p>
                      <p className="text-lg text-emerald-400 font-bold">
                        {formatCurrency(report.revenue_captured)}
                      </p>
                    </div>
                    <div className="bg-slate-900 p-3 rounded border border-slate-700">
                      <p className="text-[10px] text-slate-500 uppercase">
                        Potential
                      </p>
                      <p className="text-lg text-slate-300 font-bold">
                        {formatCurrency(report.potential_revenue)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2 border-b border-slate-800 pb-2">
                  <Target className="w-4 h-4" /> Extracted Lessons (Verify to
                  Train Cortex)
                </h3>

                <div className="space-y-3">
                  {localLessons.map((lesson, idx) => (
                    <div
                      key={lesson.id || idx}
                      className={`flex gap-4 p-4 border rounded transition-colors ${lesson.is_verified ? 'bg-emerald-900/10 border-emerald-500/30' : 'bg-slate-800/30 border-slate-700/50 hover:bg-slate-800/50'}`}
                    >
                      <div
                        className={`mt-1 ${lesson.impact_score < 0 ? 'text-red-400' : 'text-emerald-400'}`}
                      >
                        {lesson.impact_score < 0 ? (
                          <AlertTriangle className="w-4 h-4" />
                        ) : (
                          <TrendingUp className="w-4 h-4" />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-start mb-1">
                          <span className="text-xs font-bold text-indigo-300 uppercase">
                            {lesson.category}
                          </span>
                          <div className="flex gap-1">
                            {lesson.tags.map((t: string) => (
                              <span
                                key={t}
                                className="text-[9px] bg-slate-700 text-slate-300 px-1.5 py-0.5 rounded flex items-center gap-1"
                              >
                                <Tag className="w-2 h-2" /> {t}
                              </span>
                            ))}
                          </div>
                        </div>
                        <p className="text-sm text-slate-200 font-medium mb-3">
                          {lesson.insight}
                        </p>

                        <button
                          onClick={() =>
                            handleVerify(lesson.id, lesson.is_verified)
                          }
                          className={`flex items-center gap-2 text-xs font-bold px-3 py-1.5 rounded transition-all ${lesson.is_verified ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/20' : 'bg-slate-700 text-slate-400 hover:text-white'}`}
                        >
                          {lesson.is_verified ? (
                            <CheckCircle2 className="w-3 h-3" />
                          ) : (
                            <Shield className="w-3 h-3" />
                          )}
                          {lesson.is_verified
                            ? 'Verified & Learned'
                            : 'Verify Insight'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="text-center text-slate-500 py-20">
              Report unavailable.
            </div>
          )}
        </div>

        <div className="px-6 py-4 bg-slate-900 border-t border-slate-700 flex justify-between items-center text-[10px] text-slate-500 uppercase">
          <span>CONFIDENTIAL // EYES ONLY</span>
          <span>Generated by VAULT-AI</span>
        </div>
      </div>
    </div>
  );
};

export default AutopsyReportModal;
