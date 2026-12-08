import React from 'react';
import { X, AlertCircle, BookOpen, Loader2 } from 'lucide-react';

export interface SubjectFormData {
  name: string;
  code: string;
  department: string;
  description: string;
}

export interface SubjectDialogProps {
  isOpen: boolean;
  onClose: () => void;
  formData: SubjectFormData;
  onFormDataChange: (data: SubjectFormData) => void;
  onSubmit: (e: React.FormEvent) => void;
  submitting: boolean;
  error: string | null;
  isEdit?: boolean;
}

export const SubjectDialog: React.FC<SubjectDialogProps> = ({
  isOpen,
  onClose,
  formData,
  onFormDataChange,
  onSubmit,
  submitting,
  error,
  isEdit = false,
}) => {
  if (!isOpen) return null;

  const handleNameChange = (val: string) => {
    // If not edit and code wasn't manually set or matches old name abbreviation, auto-suggest code
    let nextCode = formData.code;
    if (!isEdit && (!formData.code || formData.code.trim().length <= 4)) {
      const suggested = val
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, '')
        .slice(0, 6);
      if (suggested) nextCode = suggested;
    }
    onFormDataChange({ ...formData, name: val, code: nextCode });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 border border-slate-200">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-600" />
            <h3 className="font-bold text-slate-900 font-heading">
              {isEdit ? 'Edit Subject' : 'Add New Subject'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-3.5">
          <div>
            <label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
              <span>Subject Name</span>
              <span className="text-red-500 font-bold">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="e.g. Mathematics, Advanced Physics, Chemistry"
              className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                <span>Subject Code</span>
                <span className="text-red-500 font-bold">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.code}
                onChange={(e) =>
                  onFormDataChange({
                    ...formData,
                    code: e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, ''),
                  })
                }
                placeholder="e.g. MATH101, PHY201"
                className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500 font-mono uppercase"
              />
              <p className="text-[10px] text-slate-400 mt-1">Unique code for this institute</p>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700">Department / Stream</label>
              <input
                type="text"
                value={formData.department}
                onChange={(e) => onFormDataChange({ ...formData, department: e.target.value })}
                placeholder="e.g. Science, Arts, IT, Commerce, General"
                className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">Description (Optional)</label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => onFormDataChange({ ...formData, description: e.target.value })}
              placeholder="Provide a brief summary of the syllabus or topics covered..."
              className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 bg-indigo-600 text-white rounded-xl text-xs font-semibold hover:bg-indigo-500 shadow-md shadow-indigo-600/20 disabled:opacity-50 cursor-pointer transition flex items-center gap-1.5"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>{isEdit ? 'Saving...' : 'Creating...'}</span>
                </>
              ) : (
                isEdit ? 'Save Changes' : 'Create Subject'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SubjectDialog;

