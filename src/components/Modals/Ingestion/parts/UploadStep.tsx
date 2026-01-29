import React, { useCallback } from 'react';
import {
  Upload,
  FileText,
  AlertTriangle,
  Loader2,
  X,
  Files,
} from 'lucide-react';
import { useDropzone } from 'react-dropzone';

interface Props {
  files: File[];
  status: 'idle' | 'uploading' | 'error';
  errorMsg: string | null;
  onFilesSelect: (files: File[]) => void;
  onUpload: () => void;
  onRemoveFile: (index: number) => void;
}

const UploadStep: React.FC<Props> = ({
  files,
  status,
  errorMsg,
  onFilesSelect,
  onUpload,
  onRemoveFile,
}) => {
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles?.length > 0) {
        // Append to existing files if needed, or replace.
        // User request implies "end up with 7 attachments", so usually drag-and-drop
        // implies selecting the batch. We will append to allow building a list.
        onFilesSelect(acceptedFiles);
      }
    },
    [onFilesSelect]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'text/csv': ['.csv'] },
    multiple: true, // Enable multiple files
    disabled: status === 'uploading',
  });

  return (
    <>
      <div className="space-y-2">
        <label className="block text-sm font-medium text-slate-700">
          Select Sales CSVs
        </label>

        {/* Dropzone */}
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors cursor-pointer outline-none relative
            ${isDragActive ? 'border-indigo-500 bg-indigo-50' : ''}
            ${files.length > 0 ? 'border-indigo-300 bg-slate-50' : 'border-slate-200 hover:border-indigo-300 hover:bg-slate-50'}
          `}
        >
          <input {...getInputProps()} />

          <div className="flex flex-col items-center gap-2">
            {files.length > 0 ? (
              <Files className="w-8 h-8 text-indigo-600" />
            ) : (
              <Upload
                className={`w-8 h-8 ${isDragActive ? 'text-indigo-500' : 'text-slate-400'}`}
              />
            )}

            <p className="text-sm text-slate-600">
              {isDragActive
                ? 'Drop files here...'
                : files.length > 0
                  ? 'Drag more files or click to add'
                  : 'Click to upload or drag batch'}
            </p>
            <p className="text-xs text-slate-400">CSV files only</p>
          </div>
        </div>

        {/* Selected Files List */}
        {files.length > 0 && (
          <div className="mt-4 border border-slate-200 rounded-lg overflow-hidden max-h-48 overflow-y-auto bg-white">
            <div className="bg-slate-50 px-3 py-2 border-b border-slate-100 flex justify-between items-center">
              <span className="text-xs font-bold text-slate-500 uppercase">
                {files.length} Files Selected
              </span>
              <button
                onClick={() => onFilesSelect([])}
                className="text-[10px] text-red-500 hover:underline"
              >
                Clear All
              </button>
            </div>
            <div className="divide-y divide-slate-100">
              {files.map((f, idx) => (
                <div
                  key={`${f.name}-${idx}`}
                  className="flex items-center justify-between p-3 text-sm group hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center gap-3 overflow-hidden">
                    <FileText className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                    <span className="truncate font-medium text-slate-700">
                      {f.name}
                    </span>
                    <span className="text-xs text-slate-400 flex-shrink-0">
                      {(f.size / 1024).toFixed(1)} KB
                    </span>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveFile(idx);
                    }}
                    className="p-1 text-slate-400 hover:text-red-500 rounded opacity-0 group-hover:opacity-100 transition-all"
                    disabled={status === 'uploading'}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {status === 'error' && errorMsg && (
        <div className="flex items-start gap-3 p-3 bg-red-50 text-red-700 rounded-lg text-sm border border-red-100">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Ingestion Failed</p>
            <p>{errorMsg}</p>
          </div>
        </div>
      )}

      <button
        onClick={onUpload}
        disabled={files.length === 0 || status === 'uploading'}
        className={`w-full py-2.5 rounded-lg font-medium flex items-center justify-center gap-2 transition-all
          ${
            files.length === 0 || status === 'uploading'
              ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
              : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm hover:shadow'
          }
        `}
      >
        {status === 'uploading' ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Processing Batch...
          </>
        ) : (
          `Import ${files.length > 0 ? `${files.length} Files` : ''}`
        )}
      </button>
    </>
  );
};

export default UploadStep;
