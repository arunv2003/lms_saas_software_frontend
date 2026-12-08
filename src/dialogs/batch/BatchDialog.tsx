import React, { useState, useEffect } from 'react';
import { X, AlertCircle, CalendarDays, BookOpen, Layers, Check } from 'lucide-react';
import { api } from '../../services/api.js';

export interface BatchFormData {
  name: string;
  code: string;
  courseId?: string;
  semester?: number;
  academicYear?: string;
  section?: string;
  startDate: string;
  endDate: string;
  maxStudents: number;
}

export interface BatchDialogProps {
  isOpen: boolean;
  onClose: () => void;
  formData: BatchFormData;
  onFormDataChange: (data: BatchFormData) => void;
  onSubmit: (e: React.FormEvent) => void;
  submitting: boolean;
  error: string | null;
}

export const BatchDialog: React.FC<BatchDialogProps> = ({
  isOpen,
  onClose,
  formData,
  onFormDataChange,
  onSubmit,
  submitting,
  error,
}) => {
  const [courses, setCourses] = useState<any[]>([]);
  const [loadingCourses, setLoadingCourses] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchCourses();
    }
  }, [isOpen]);

  const fetchCourses = async () => {
    try {
      setLoadingCourses(true);
      const res = await api.get('/institute/courses');
      const list = res.data?.data?.courses || [];
      setCourses(list);
    } catch (err) {
      console.error('Error fetching courses for batch:', err);
    } finally {
      setLoadingCourses(false);
    }
  };

  if (!isOpen) return null;

  const selectedCourse = courses.find((c) => c._id === formData.courseId);
  const totalSemesters = selectedCourse?.totalSemesters || 1;
  const currentSemester = formData.semester || 1;

  // Subjects in the selected course's semester
  const semesterData = selectedCourse?.semesters?.find((s: any) => s.semesterNumber === currentSemester);
  const semesterSubjects: any[] = semesterData?.subjectIds || [];

  const handleCourseChange = (courseId: string) => {
    const course = courses.find((c) => c._id === courseId);
    const sec = formData.section || 'A';
    const sem = 1;
    const year = formData.academicYear || `${new Date().getFullYear()}-${new Date().getFullYear() + 1}`;

    let autoName = formData.name;
    let autoCode = formData.code;
    if (course) {
      const slugUpper = (course.slug || course.title).slice(0, 6).toUpperCase().replace(/[^A-Z0-9]/g, '');
      autoName = `${course.title} - Semester ${sem} (Section ${sec})`;
      autoCode = `${slugUpper}-S${sem}-${sec}`;
    }

    onFormDataChange({
      ...formData,
      courseId,
      semester: sem,
      academicYear: year,
      section: sec,
      name: autoName,
      code: autoCode,
    });
  };

  const handleSemesterChange = (sem: number) => {
    const course = selectedCourse;
    const sec = formData.section || 'A';
    let autoName = formData.name;
    let autoCode = formData.code;
    if (course) {
      const slugUpper = (course.slug || course.title).slice(0, 6).toUpperCase().replace(/[^A-Z0-9]/g, '');
      autoName = `${course.title} - Semester ${sem} (Section ${sec})`;
      autoCode = `${slugUpper}-S${sem}-${sec}`;
    }

    onFormDataChange({
      ...formData,
      semester: sem,
      name: autoName,
      code: autoCode,
    });
  };

  const handleSectionChange = (sec: string) => {
    const course = selectedCourse;
    const sem = formData.semester || 1;
    let autoName = formData.name;
    let autoCode = formData.code;
    if (course) {
      const slugUpper = (course.slug || course.title).slice(0, 6).toUpperCase().replace(/[^A-Z0-9]/g, '');
      autoName = `${course.title} - Semester ${sem} (Section ${sec.toUpperCase()})`;
      autoCode = `${slugUpper}-S${sem}-${sec.toUpperCase()}`;
    }

    onFormDataChange({
      ...formData,
      section: sec.toUpperCase(),
      name: autoName,
      code: autoCode,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl space-y-4 border border-slate-200 my-8">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <CalendarDays className="w-5 h-5 text-indigo-600" />
            <div>
              <h3 className="font-bold text-slate-900 font-heading">Create Academic Batch / Division</h3>
              <p className="text-[11px] text-slate-500">Link batch with a degree course and active semester</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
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
          {/* Course & Semester Selection */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-indigo-50/40 border border-indigo-100 rounded-2xl">
            <div>
              <label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
                <span>Select Program / Course <span className="text-red-500">*</span></span>
              </label>
              <select
                required
                value={formData.courseId || ''}
                onChange={(e) => handleCourseChange(e.target.value)}
                className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500 bg-white font-medium"
              >
                <option value="">-- Choose Course --</option>
                {courses.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.title} ({c.totalSemesters || 1} Semesters)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                <Layers className="w-3.5 h-3.5 text-indigo-600" />
                <span>Active Semester <span className="text-red-500">*</span></span>
              </label>
              <select
                required
                value={formData.semester || 1}
                onChange={(e) => handleSemesterChange(Number(e.target.value))}
                disabled={!selectedCourse}
                className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500 bg-white font-medium disabled:opacity-50"
              >
                {Array.from({ length: totalSemesters }, (_, i) => i + 1).map((s) => (
                  <option key={s} value={s}>
                    Semester {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700">Section / Division</label>
              <input
                type="text"
                value={formData.section || ''}
                onChange={(e) => handleSectionChange(e.target.value)}
                placeholder="e.g. A, B, Section 1"
                className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500 bg-white"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700">Academic Session / Year</label>
              <input
                type="text"
                value={formData.academicYear || ''}
                onChange={(e) => onFormDataChange({ ...formData, academicYear: e.target.value })}
                placeholder="e.g. 2024-2025"
                className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500 bg-white"
              />
            </div>
          </div>

          {/* Mapped Subjects Preview for this Batch */}
          {selectedCourse && (
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700 flex items-center gap-1">
                  <Layers className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Curriculum Subjects for Semester {currentSemester}:</span>
                </span>
                <span className="text-[10px] text-slate-500 font-medium">
                  {semesterSubjects.length} subjects enrolled
                </span>
              </div>
              {semesterSubjects.length > 0 ? (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {semesterSubjects.map((sub: any) => (
                    <span
                      key={sub._id || sub}
                      className="inline-flex items-center gap-1 px-2 py-0.5 bg-white border border-slate-200 rounded-md text-[11px] font-medium text-slate-800"
                    >
                      <Check className="w-3 h-3 text-emerald-600" />
                      <span>{sub.name || sub}</span>
                      {sub.code && <span className="font-mono text-[9px] text-indigo-500">({sub.code})</span>}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-[11px] text-slate-400 italic">
                  No subjects were mapped to Semester {currentSemester} in this course yet.
                </p>
              )}
            </div>
          )}

          {/* Batch Name & Code */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700">
                Batch Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => onFormDataChange({ ...formData, name: e.target.value })}
                placeholder="e.g. BCA - Semester 1 (Section A)"
                className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700">
                Batch Code <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.code}
                onChange={(e) => onFormDataChange({ ...formData, code: e.target.value.toUpperCase() })}
                placeholder="e.g. BCA-S1-A"
                className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-xs font-mono uppercase focus:outline-hidden focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700">
                Start Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                required
                value={formData.startDate}
                onChange={(e) => onFormDataChange({ ...formData, startDate: e.target.value })}
                className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700">
                End Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                required
                value={formData.endDate}
                onChange={(e) => onFormDataChange({ ...formData, endDate: e.target.value })}
                className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700">Max Capacity</label>
              <input
                type="number"
                min={1}
                value={formData.maxStudents}
                onChange={(e) => onFormDataChange({ ...formData, maxStudents: Number(e.target.value) })}
                className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-semibold hover:bg-indigo-500 shadow-md shadow-indigo-600/20 disabled:opacity-50 cursor-pointer"
            >
              {submitting ? 'Creating Batch...' : 'Create Batch & Link Semester'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BatchDialog;
