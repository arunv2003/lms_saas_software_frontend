import React, { useState, useRef } from 'react';
import { FileText, UploadCloud, Check, ExternalLink, Trash2, Loader2, AlertCircle, FileCheck } from 'lucide-react';
import { uploadService } from '../../services/upload.service.js';

interface FileUploadProps {
  value?: string;
  onChange: (url: string, fileMeta?: { name: string; size?: number }) => void;
  label?: string;
  category?: 'document' | 'logo' | 'avatar' | 'general';
  accept?: string;
  helperText?: string;
  compact?: boolean;
  className?: string;
}

export const FileUpload: React.FC<FileUploadProps> = ({
  value,
  onChange,
  label,
  category = 'document',
  accept = '.pdf,.doc,.docx,.jpg,.jpeg,.png,.webp,.txt',
  helperText = 'PDF, DOC, DOCX, or Image (Max 50MB)',
  compact = false,
  className = '',
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    setError(null);

    // Validate size (50MB)
    if (file.size > 50 * 1024 * 1024) {
      setError('File exceeds 50MB limit.');
      return;
    }

    try {
      setIsUploading(true);
      const res = await uploadService.uploadFile(file, category);
      onChange(res.url, { name: res.originalName, size: res.size });
    } catch (err: any) {
      console.error('File upload failed:', err);
      const message = err.response?.data?.message || err.message || 'Failed to upload document. Please try again.';
      setError(message);
    } finally {
      setIsUploading(false);
    }
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const copyUrl = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (value) {
      navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Compact inline upload mode (ideal for table rows or dense modals)
  if (compact) {
    return (
      <div className={`space-y-1.5 ${className}`}>
        {label && (
          <label className="text-[10px] font-semibold text-slate-500 block">
            {label.endsWith('*') ? (
              <>
                {label.slice(0, -1).trim()} <span className="text-red-500 font-bold">*</span>
              </>
            ) : (
              label
            )}
          </label>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          className="hidden"
          onChange={onFileChange}
          disabled={isUploading}
        />

        {value ? (
          <div className="flex items-center justify-between px-2.5 py-1.5 bg-emerald-50 border border-emerald-200 rounded-xl text-[11px] text-emerald-800">
            <div className="flex items-center space-x-1.5 min-w-0 mr-2">
              <FileCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span className="truncate font-mono font-medium" title={value}>
                {value.split('/').pop() || 'Uploaded Document'}
              </span>
            </div>
            <div className="flex items-center space-x-1 shrink-0">
              <a
                href={value}
                target="_blank"
                rel="noreferrer"
                className="p-1 hover:bg-emerald-100 rounded-md text-emerald-700 transition"
                title="View document"
              >
                <ExternalLink className="w-3 h-3" />
              </a>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-1.5 py-0.5 hover:bg-emerald-100 rounded text-[10px] font-bold text-emerald-700 transition"
              >
                Change
              </button>
              <button
                type="button"
                onClick={handleRemove}
                className="p-1 hover:bg-rose-100 text-rose-600 rounded-md transition"
                title="Remove"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center space-x-2">
            <button
              type="button"
              disabled={isUploading}
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 flex items-center justify-center space-x-1.5 px-3 py-2 bg-white hover:bg-slate-50 border border-slate-200 hover:border-indigo-300 rounded-xl text-[11px] font-bold text-slate-700 transition shadow-2xs cursor-pointer disabled:opacity-60"
            >
              {isUploading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-600" />
                  <span className="text-indigo-600">Uploading File...</span>
                </>
              ) : (
                <>
                  <UploadCloud className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Upload Document</span>
                </>
              )}
            </button>
          </div>
        )}

        {error && (
          <p className="text-[10px] text-rose-600 flex items-center space-x-1">
            <AlertCircle className="w-3 h-3 shrink-0" />
            <span>{error}</span>
          </p>
        )}
      </div>
    );
  }

  // Full dropzone mode
  return (
    <div className={`space-y-2 ${className}`}>
      {label && (
        <label className="block text-xs font-bold text-slate-700">
          {label.endsWith('*') ? (
            <>
              {label.slice(0, -1).trim()} <span className="text-red-500 font-bold">*</span>
            </>
          ) : (
            label
          )}
        </label>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={onFileChange}
        disabled={isUploading}
      />

      {value ? (
        <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <FileText className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-800 truncate" title={value}>
                  {value.split('/').pop() || 'Uploaded Document'}
                </p>
                <p className="text-[10px] text-emerald-600 font-semibold flex items-center space-x-1">
                  <Check className="w-3 h-3" />
                  <span>Saved to Backend DB</span>
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-1.5">
              <a
                href={value}
                target="_blank"
                rel="noreferrer"
                className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold transition flex items-center space-x-1"
              >
                <ExternalLink className="w-3 h-3" />
                <span>View</span>
              </a>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-2.5 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-600 text-[11px] font-bold transition"
              >
                Replace
              </button>
              <button
                type="button"
                onClick={handleRemove}
                className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-xl transition"
                title="Remove File"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Generated URL bar */}
          <div className="flex items-center space-x-2 bg-slate-50 px-2.5 py-1.5 rounded-xl text-[10px] border border-slate-200/60 font-mono text-slate-600">
            <span className="truncate flex-1" title={value}>{value}</span>
            <button
              type="button"
              onClick={copyUrl}
              className="text-slate-500 hover:text-indigo-600 font-bold shrink-0"
            >
              {copied ? 'Copied!' : 'Copy Link'}
            </button>
          </div>
        </div>
      ) : (
        <div
          onClick={() => !isUploading && fileInputRef.current?.click()}
          className="border-2 border-dashed border-slate-200 hover:border-indigo-400 bg-slate-50/60 hover:bg-indigo-50/30 transition-all rounded-2xl p-4 flex flex-col items-center justify-center text-center cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl bg-white shadow-2xs border border-slate-200 group-hover:scale-105 transition-transform flex items-center justify-center text-indigo-600 mb-2">
            {isUploading ? <Loader2 className="w-5 h-5 animate-spin" /> : <UploadCloud className="w-5 h-5" />}
          </div>
          <p className="text-xs font-bold text-slate-700">
            {isUploading ? 'Uploading & Generating Backend URL...' : 'Click or drop document to upload'}
          </p>
          <p className="text-[10px] text-slate-400 mt-0.5">{helperText}</p>
        </div>
      )}

      {error && (
        <div className="flex items-center space-x-1.5 text-rose-600 text-[11px] bg-rose-50 px-2.5 py-1.5 rounded-xl border border-rose-100">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};
