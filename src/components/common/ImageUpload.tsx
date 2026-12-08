import React, { useState, useRef } from 'react';
import { UploadCloud, Check, Copy, Trash2, Image as ImageIcon, Loader2, AlertCircle } from 'lucide-react';
import { uploadService } from '../../services/upload.service.js';

interface ImageUploadProps {
  value?: string;
  onChange: (url: string) => void;
  label?: string;
  category?: 'avatar' | 'logo' | 'course_thumbnail' | 'document' | 'general';
  entityType?: 'user_avatar' | 'institute_logo' | 'course_thumbnail';
  entityId?: string;
  aspect?: 'square' | 'circle' | 'video' | 'wide';
  helperText?: string;
  className?: string;
}

export const ImageUpload: React.FC<ImageUploadProps> = ({
  value,
  onChange,
  label = 'Upload Image',
  category = 'general',
  entityType,
  entityId,
  aspect = 'square',
  helperText = 'PNG, JPG, WEBP, or SVG up to 10MB',
  className = '',
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    setError(null);

    // Validate mime type
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (PNG, JPG, WEBP, etc.)');
      return;
    }

    // Validate size (10MB)
    if (file.size > 10 * 1024 * 1024) {
      setError('File size exceeds the 10MB limit.');
      return;
    }

    try {
      setIsUploading(true);
      const res = await uploadService.uploadImage(file, {
        category,
        entityType,
        entityId,
      });

      // The backend returns the full generated URL combining the backend host!
      onChange(res.url);
    } catch (err: any) {
      console.error('Image upload failed:', err);
      const message = err.response?.data?.message || err.message || 'Failed to upload image. Please try again.';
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

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const copyUrl = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (value) {
      navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Aspect ratio classes
  const aspectClass =
    aspect === 'circle'
      ? 'w-28 h-28 rounded-full'
      : aspect === 'video'
      ? 'w-full aspect-video rounded-xl'
      : aspect === 'wide'
      ? 'w-full h-36 rounded-xl'
      : 'w-32 h-32 rounded-xl';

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

      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !isUploading && fileInputRef.current?.click()}
        className={`group relative border-2 border-dashed transition-all cursor-pointer overflow-hidden flex flex-col items-center justify-center p-3 text-center
          ${isDragging ? 'border-indigo-500 bg-indigo-50/50 scale-[1.01]' : 'border-slate-200 bg-slate-50/50 hover:bg-slate-100/70 hover:border-slate-300'}
          ${aspect === 'circle' ? 'w-28 h-28 rounded-full mx-auto' : 'rounded-2xl w-full min-h-[140px]'}
        `}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={onFileChange}
          disabled={isUploading}
        />

        {value ? (
          <div className="relative w-full h-full flex flex-col items-center justify-center">
            <div className={`overflow-hidden relative shadow-inner bg-slate-100 ${aspectClass}`}>
              <img
                src={value}
                alt="Uploaded preview"
                className="w-full h-full object-cover"
                onError={(e) => {
                  // Fallback if image fails to load
                  (e.target as HTMLImageElement).src = '/logo.png';
                }}
              />
              {/* Overlay on hover */}
              <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-2">
                <span className="text-[11px] font-semibold text-white px-2 py-1 bg-white/20 backdrop-blur-sm rounded-lg">
                  Change
                </span>
                <button
                  type="button"
                  onClick={handleRemove}
                  className="p-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg transition"
                  title="Remove Image"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center space-y-2 py-3 px-2">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
              {isUploading ? <Loader2 className="w-5 h-5 animate-spin" /> : <UploadCloud className="w-5 h-5" />}
            </div>
            <div className="space-y-0.5">
              <p className="text-xs font-semibold text-slate-700">
                {isUploading ? 'Uploading to Server...' : 'Click to upload or drag & drop'}
              </p>
              <p className="text-[10px] text-slate-400">{helperText}</p>
            </div>
          </div>
        )}

        {/* Uploading Spinner Overlay */}
        {isUploading && (
          <div className="absolute inset-0 bg-white/80 backdrop-blur-xs flex flex-col items-center justify-center space-y-2 z-10">
            <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
            <span className="text-[11px] font-medium text-slate-600">Generating URL & Saving...</span>
          </div>
        )}
      </div>

      {/* Generated Backend URL preview and quick copy */}
      {value && (
        <div className="flex items-center space-x-2 bg-slate-100/80 border border-slate-200/80 px-2.5 py-1.5 rounded-xl text-[11px]">
          <ImageIcon className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span className="text-slate-600 font-mono truncate select-all flex-1" title={value}>
            {value}
          </span>
          <button
            type="button"
            onClick={copyUrl}
            className="p-1 hover:bg-slate-200 text-slate-500 rounded-md transition flex items-center space-x-1 shrink-0"
            title="Copy Generated URL"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-[10px] text-emerald-600 font-bold">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span className="text-[10px] text-slate-500">Copy</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="flex items-center space-x-1.5 text-rose-600 text-[11px] bg-rose-50 px-2.5 py-1.5 rounded-lg border border-rose-100">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};
