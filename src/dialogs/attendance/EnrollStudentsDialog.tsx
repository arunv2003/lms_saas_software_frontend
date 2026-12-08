import React, { useState, useEffect } from 'react';
import { X, Search, Check, Users, UserPlus, Loader2, AlertCircle } from 'lucide-react';
import { api } from '../../services/api.js';

export interface EnrollStudentsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  batch: { _id: string; name: string; code: string } | null;
  alreadyEnrolledIds: string[];
  onSuccess: () => void;
}

export const EnrollStudentsDialog: React.FC<EnrollStudentsDialogProps> = ({
  isOpen,
  onClose,
  batch,
  alreadyEnrolledIds,
  onSuccess,
}) => {
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      fetchStudents();
      setSelectedIds(alreadyEnrolledIds);
      setError(null);
      setSearch('');
    }
  }, [isOpen, batch]);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const res = await api.get('/institute/students', {
        params: { limit: 150, status: 'ACTIVE' },
      });
      const list = res.data?.data?.members || [];
      setStudents(list);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load students.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !batch) return null;

  const filteredStudents = students.filter((s) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase().trim();
    const fullName = `${s.firstName || ''} ${s.lastName || ''}`.toLowerCase();
    const email = (s.email || '').toLowerCase();
    const admClass = (s.profile?.admissionClass || '').toLowerCase();
    const roll = (s.profile?.rollNumber || '').toLowerCase();
    return fullName.includes(q) || email.includes(q) || admClass.includes(q) || roll.includes(q);
  });

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    const allFilteredIds = filteredStudents.map((s) => s._id);
    const allSelected = allFilteredIds.every((id) => selectedIds.includes(id));
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !allFilteredIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...allFilteredIds])));
    }
  };

  const handleEnroll = async () => {
    if (selectedIds.length === 0) {
      setError('Please select at least one student to enroll.');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);

      await api.post('/institute/enrollments', {
        studentIds: selectedIds,
        batchId: batch._id,
      });

      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to enroll students.');
    } finally {
      setSubmitting(false);
    }
  };

  const newlySelectedCount = selectedIds.filter((id) => !alreadyEnrolledIds.includes(id)).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl space-y-4 border border-slate-200 my-8 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-slate-900 font-heading text-lg">Enroll Students into Batch</h3>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                {batch.name} ({batch.code})
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Select candidates from your registered student roster to take attendance in this class/batch.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Error notification */}
        {error && (
          <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl flex items-center gap-2 shrink-0">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Search & Select All controls */}
        <div className="flex items-center justify-between gap-3 shrink-0">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by student name, roll number, or class..."
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 rounded-xl border border-slate-200 focus:bg-white focus:outline-hidden focus:border-indigo-500 transition"
            />
          </div>

          <button
            type="button"
            onClick={handleSelectAll}
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition cursor-pointer shrink-0"
          >
            {filteredStudents.length > 0 &&
            filteredStudents.every((s) => selectedIds.includes(s._id))
              ? 'Deselect All'
              : 'Select All'}
          </button>
        </div>

        {/* Students Checklist List */}
        <div className="overflow-y-auto flex-1 divide-y divide-slate-100 border border-slate-100 rounded-2xl max-h-72">
          {loading ? (
            <div className="p-8 text-center text-slate-400 text-xs">Loading available students...</div>
          ) : filteredStudents.length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-xs">
              No matching students found in your institute.
            </div>
          ) : (
            filteredStudents.map((s) => {
              const isSelected = selectedIds.includes(s._id);
              const isAlreadyEnrolled = alreadyEnrolledIds.includes(s._id);
              const fullName = `${s.firstName || ''} ${s.lastName || ''}`.trim();
              const p = s.profile || {};
              const trackInfo = p.admissionClass || p.degreeProgram || 'Student';

              return (
                <div
                  key={s._id}
                  onClick={() => toggleSelect(s._id)}
                  className={`p-3 flex items-center justify-between hover:bg-slate-50 cursor-pointer transition ${
                    isSelected ? 'bg-indigo-50/40' : ''
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-4 h-4 rounded-md border flex items-center justify-center transition ${
                        isSelected
                          ? 'bg-indigo-600 border-indigo-600 text-white'
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>

                    <div className="w-8 h-8 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs uppercase shrink-0">
                      {s.firstName?.[0] || 'S'}
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-xs text-slate-900">{fullName}</p>
                        {isAlreadyEnrolled && (
                          <span className="text-[9px] px-1.5 py-0.2 rounded-md font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            Enrolled
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-slate-400 font-mono">
                        {trackInfo} {p.academicStream ? `• ${p.academicStream}` : ''}
                      </p>
                    </div>
                  </div>

                  <span className="text-[11px] text-slate-400">{s.email}</span>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Actions */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between shrink-0">
          <div className="text-xs text-slate-500">
            Selected: <span className="font-semibold text-slate-800">{selectedIds.length}</span> students
            {newlySelectedCount > 0 && (
              <span className="ml-1 text-emerald-600 font-medium">({newlySelectedCount} new)</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer transition"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={submitting || selectedIds.length === 0}
              onClick={handleEnroll}
              className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-sm shadow-indigo-600/30 transition disabled:opacity-50 cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Enrolling...</span>
                </>
              ) : (
                <>
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Save Batch Enrollment</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EnrollStudentsDialog;

