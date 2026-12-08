import React, { useState, useEffect } from 'react';
import { X, AlertCircle, BookOpen, Layers, IndianRupee, Tag, Plus, Check, Sparkles } from 'lucide-react';
import { api } from '../../services/api.js';

export interface CourseSubject {
  _id: string;
  name: string;
  code: string;
  department?: string;
}

export interface CourseSemesterData {
  semesterNumber: number;
  title?: string;
  subjectIds: string[];
}

export interface CourseFormData {
  title: string;
  slug: string;
  description: string;
  totalSemesters: number;
  semesters: CourseSemesterData[];
  subjectId?: string;
  subject?: string;
  subjectIds?: string[];
  subjects?: string[];
  price: number | string;
  offerPrice: number | string;
  level?: string;
  isFree?: boolean;
  status?: string;
}

export interface CourseDialogProps {
  isOpen: boolean;
  onClose: () => void;
  formData: CourseFormData;
  onFormDataChange: (data: CourseFormData) => void;
  onSubmit: (e: React.FormEvent) => void;
  submitting: boolean;
  error: string | null;
}

export const CourseDialog: React.FC<CourseDialogProps> = ({
  isOpen,
  onClose,
  formData,
  onFormDataChange,
  onSubmit,
  submitting,
  error,
}) => {
  const [availableSubjects, setAvailableSubjects] = useState<CourseSubject[]>([]);
  const [loadingSubjects, setLoadingSubjects] = useState(false);
  const [activeSem, setActiveSem] = useState(1);

  useEffect(() => {
    if (isOpen) {
      fetchInstituteSubjects();
    }
  }, [isOpen]);

  // Ensure semesters array exists and matches totalSemesters
  useEffect(() => {
    if (!isOpen) return;
    const total = formData.totalSemesters || 6;
    const currentSems = formData.semesters || [];
    let updated = false;
    const nextSems: CourseSemesterData[] = [];

    for (let i = 1; i <= total; i++) {
      const existing = currentSems.find((s) => s.semesterNumber === i);
      if (existing) {
        nextSems.push(existing);
      } else {
        nextSems.push({ semesterNumber: i, title: `Semester ${i}`, subjectIds: [] });
        updated = true;
      }
    }

    if (updated || nextSems.length !== currentSems.length) {
      onFormDataChange({
        ...formData,
        totalSemesters: total,
        semesters: nextSems,
      });
    }

    if (activeSem > total) {
      setActiveSem(1);
    }
  }, [formData.totalSemesters, isOpen]);

  const fetchInstituteSubjects = async () => {
    try {
      setLoadingSubjects(true);
      const res = await api.get('/institute/subjects');
      const list = res.data?.data?.subjects || res.data?.data || [];
      setAvailableSubjects(list);
    } catch (err) {
      console.error('Error fetching institute subjects:', err);
    } finally {
      setLoadingSubjects(false);
    }
  };

  if (!isOpen) return null;

  const handleTitleChange = (val: string) => {
    const slug = val
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');
    onFormDataChange({ ...formData, title: val, slug });
  };

  const handleTotalSemestersChange = (total: number) => {
    const currentSems = formData.semesters || [];
    const nextSems: CourseSemesterData[] = [];
    for (let i = 1; i <= total; i++) {
      const existing = currentSems.find((s) => s.semesterNumber === i);
      nextSems.push(existing || { semesterNumber: i, title: `Semester ${i}`, subjectIds: [] });
    }
    const allSubjectIds = Array.from(new Set(nextSems.flatMap((s) => s.subjectIds)));
    const allSubjectNames = allSubjectIds
      .map((sid) => availableSubjects.find((s) => s._id === sid)?.name)
      .filter(Boolean) as string[];

    onFormDataChange({
      ...formData,
      totalSemesters: total,
      semesters: nextSems,
      subjectIds: allSubjectIds,
      subjects: allSubjectNames,
      subjectId: allSubjectIds[0] || undefined,
      subject: allSubjectNames.join(', '),
    });

    if (activeSem > total) {
      setActiveSem(1);
    }
  };

  const currentSemData =
    formData.semesters?.find((s) => s.semesterNumber === activeSem) || {
      semesterNumber: activeSem,
      title: `Semester ${activeSem}`,
      subjectIds: [],
    };

  const handleAddSubjectToSemester = (semNum: number, subId: string) => {
    if (!subId) return;
    const currentSems = formData.semesters || [];
    const nextSems = currentSems.map((sem) => {
      if (sem.semesterNumber === semNum) {
        const nextIds = sem.subjectIds.includes(subId) ? sem.subjectIds : [...sem.subjectIds, subId];
        return { ...sem, subjectIds: nextIds };
      }
      return sem;
    });

    const allSubjectIds = Array.from(new Set(nextSems.flatMap((s) => s.subjectIds)));
    const allSubjectNames = allSubjectIds
      .map((sid) => availableSubjects.find((s) => s._id === sid)?.name)
      .filter(Boolean) as string[];

    onFormDataChange({
      ...formData,
      semesters: nextSems,
      subjectIds: allSubjectIds,
      subjects: allSubjectNames,
      subjectId: allSubjectIds[0] || undefined,
      subject: allSubjectNames.join(', '),
    });
  };

  const handleRemoveSubjectFromSemester = (semNum: number, subId: string) => {
    const currentSems = formData.semesters || [];
    const nextSems = currentSems.map((sem) => {
      if (sem.semesterNumber === semNum) {
        return { ...sem, subjectIds: sem.subjectIds.filter((id) => id !== subId) };
      }
      return sem;
    });

    const allSubjectIds = Array.from(new Set(nextSems.flatMap((s) => s.subjectIds)));
    const allSubjectNames = allSubjectIds
      .map((sid) => availableSubjects.find((s) => s._id === sid)?.name)
      .filter(Boolean) as string[];

    onFormDataChange({
      ...formData,
      semesters: nextSems,
      subjectIds: allSubjectIds,
      subjects: allSubjectNames,
      subjectId: allSubjectIds[0] || undefined,
      subject: allSubjectNames.join(', '),
    });
  };

  const totalMappedSubjects = formData.semesters?.reduce(
    (acc, s) => acc + (s.subjectIds?.length || 0),
    0
  ) || 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-5 sm:p-7 shadow-2xl space-y-4 border border-slate-200 my-auto animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shadow-xs shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-lg font-heading leading-tight">
                Create New Course / Program
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Configure degree semesters and map curriculum subjects
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            type="button"
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-4">
          
          {/* Row 1: Course Title & Total Semesters */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
            <div className="sm:col-span-7">
              <label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                <span>Course Title</span>
                <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="e.g. Bachelor of Computer Applications (BCA)"
                className="w-full mt-1 px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 transition shadow-2xs"
              />
            </div>

            <div className="sm:col-span-5">
              <label className="text-xs font-semibold text-slate-700 flex items-center justify-between">
                <span>Total Semesters</span>
                <span className="text-[10px] text-slate-400 font-normal">Terms / Sems</span>
              </label>
              <select
                value={formData.totalSemesters || 6}
                onChange={(e) => handleTotalSemestersChange(Number(e.target.value))}
                className="w-full mt-1 px-3 py-2.5 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 bg-white focus:outline-hidden focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 transition cursor-pointer shadow-2xs"
              >
                <option value={1}>1 Semester (Annual Term)</option>
                <option value={2}>2 Semesters (1 Year / Diploma)</option>
                <option value={3}>3 Semesters (1.5 Years)</option>
                <option value={4}>4 Semesters (2 Years / MCA, MBA)</option>
                <option value={6}>6 Semesters (3 Years / BCA, B.Sc)</option>
                <option value={8}>8 Semesters (4 Years / B.Tech)</option>
                <option value={10}>10 Semesters (5 Years Integrated)</option>
                <option value={12}>12 Semesters (6 Years)</option>
              </select>
            </div>
          </div>

          {/* Row 2: URL Slug */}
          <div>
            <label className="text-xs font-semibold text-slate-700 flex items-center justify-between">
              <span>URL Slug</span>
              <span className="text-[10px] text-slate-400 font-mono">Unique Identifier</span>
            </label>
            <div className="relative mt-1 flex rounded-xl shadow-2xs">
              <span className="inline-flex items-center px-3 rounded-l-xl border border-r-0 border-slate-200 bg-slate-50 text-slate-400 font-mono text-[11px]">
                /courses/
              </span>
              <input
                type="text"
                required
                value={formData.slug}
                onChange={(e) => onFormDataChange({ ...formData, slug: e.target.value })}
                placeholder="bachelor-of-computer-applications"
                className="w-full px-3 py-2 border border-slate-200 rounded-r-xl text-xs font-mono bg-white focus:outline-hidden focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 transition"
              />
            </div>
          </div>

          {/* Semester & Subject Mapping Card */}
          <div className="bg-slate-50/80 border border-slate-200/90 rounded-2xl p-4 space-y-3.5">
            
            {/* Header info */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-indigo-100/70 text-indigo-700 flex items-center justify-center">
                  <Layers className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900 font-heading">
                    Semester Curriculum & Subject Mapping
                  </h4>
                  <p className="text-[10px] text-slate-500">
                    Click each semester below to configure its subjects
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                <Sparkles className="w-2.5 h-2.5" />
                <span>{totalMappedSubjects} mapped</span>
              </span>
            </div>

            {/* Clean Semester Pills - Flex Wrap (NO ugly scrollbars) */}
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              {Array.from({ length: formData.totalSemesters || 6 }, (_, i) => i + 1).map((semNum) => {
                const count =
                  formData.semesters?.find((s) => s.semesterNumber === semNum)?.subjectIds?.length || 0;
                const isActive = activeSem === semNum;
                return (
                  <button
                    key={semNum}
                    type="button"
                    onClick={() => setActiveSem(semNum)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer select-none ${
                      isActive
                        ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30 ring-2 ring-indigo-600/20'
                        : 'bg-white border border-slate-200/90 text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/40 shadow-2xs'
                    }`}
                  >
                    <span>Sem {semNum}</span>
                    <span
                      className={`text-[10px] min-w-4 h-4 px-1 rounded-full font-bold flex items-center justify-center ${
                        isActive
                          ? 'bg-white/25 text-white'
                          : count > 0
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-100 text-slate-400'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Active Semester Subjects Box */}
            <div className="bg-white rounded-xl border border-slate-200 p-3.5 space-y-3 shadow-2xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-md bg-indigo-600 text-white flex items-center justify-center font-bold text-[11px]">
                    {activeSem}
                  </span>
                  <span className="text-xs font-bold text-slate-900 font-heading">
                    Semester {activeSem} Subjects
                  </span>
                  <span className="text-[10px] text-slate-400 font-medium">
                    ({currentSemData.subjectIds?.length || 0} assigned)
                  </span>
                </div>
                {loadingSubjects && (
                  <span className="text-[10px] text-slate-400">Loading master subjects...</span>
                )}
              </div>

              {/* Subject Chips */}
              {currentSemData.subjectIds && currentSemData.subjectIds.length > 0 ? (
                <div className="flex flex-wrap gap-1.5 p-2.5 bg-slate-50/70 border border-slate-100 rounded-xl min-h-[46px] items-center">
                  {currentSemData.subjectIds.map((id) => {
                    const sub = availableSubjects.find((s) => s._id === id);
                    const name = sub?.name || id;
                    const code = sub?.code;
                    return (
                      <span
                        key={id}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-indigo-200 text-indigo-800 rounded-lg text-xs font-medium shadow-2xs"
                      >
                        <Check className="w-3 h-3 text-emerald-600 shrink-0" />
                        <span>{name}</span>
                        {code && (
                          <span className="font-mono text-[10px] text-indigo-500 bg-indigo-50 px-1 py-0.2 rounded-xs">
                            {code}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => handleRemoveSubjectFromSemester(activeSem, id)}
                          className="text-slate-400 hover:text-red-500 p-0.5 rounded-sm transition cursor-pointer ml-0.5"
                          title="Remove from this semester"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    );
                  })}
                </div>
              ) : (
                <div className="py-4 px-3 text-center border border-dashed border-slate-200 rounded-xl bg-slate-50/40">
                  <p className="text-xs text-slate-500 font-medium">
                    No subjects assigned to Semester {activeSem} yet
                  </p>
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    Select a subject from the dropdown below to map it to this semester.
                  </p>
                </div>
              )}

              {/* Add Subject Dropdown */}
              <div className="relative">
                <select
                  value=""
                  onChange={(e) => {
                    const id = e.target.value;
                    if (id) handleAddSubjectToSemester(activeSem, id);
                  }}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs bg-white text-slate-700 focus:outline-hidden focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 cursor-pointer transition font-medium shadow-2xs"
                >
                  <option value="">+ Add Subject to Semester {activeSem}...</option>
                  {availableSubjects
                    .filter((s) => !currentSemData.subjectIds?.includes(s._id))
                    .map((sub) => (
                      <option key={sub._id} value={sub._id}>
                        {sub.name} ({sub.code}) {sub.department ? `• ${sub.department}` : ''}
                      </option>
                    ))}
                </select>
              </div>
            </div>
          </div>

          {/* Pricing: Price & Offer Price */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div>
              <label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                <IndianRupee className="w-3.5 h-3.5 text-slate-500" />
                <span>Price (₹)</span>
                <span className="text-slate-400 font-normal text-[10px]">(MRP / Original)</span>
              </label>
              <input
                type="number"
                min="0"
                value={formData.price}
                onChange={(e) =>
                  onFormDataChange({
                    ...formData,
                    price: e.target.value,
                  })
                }
                placeholder="e.g. 2999"
                className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                <Tag className="w-3.5 h-3.5 text-emerald-600" />
                <span>Offer Price (₹)</span>
                <span className="text-emerald-600 font-semibold text-[10px]">(Selling Price)</span>
              </label>
              <input
                type="number"
                min="0"
                value={formData.offerPrice}
                onChange={(e) =>
                  onFormDataChange({
                    ...formData,
                    offerPrice: e.target.value,
                  })
                }
                placeholder="e.g. 999"
                className="w-full mt-1 px-3 py-2 border border-emerald-300 rounded-xl text-xs focus:outline-hidden focus:border-emerald-500 bg-emerald-50/20 font-medium text-emerald-950"
              />
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-3.5 border-t border-slate-100">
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
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-md shadow-indigo-600/25 transition disabled:opacity-50 cursor-pointer flex items-center gap-2"
            >
              <span>{submitting ? 'Creating Course...' : 'Create Course & Curriculum'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CourseDialog;
