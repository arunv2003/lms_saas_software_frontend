import React, { useMemo } from 'react';
import { X, AlertCircle, BookOpen, FlaskConical, School, Calendar, Layers, Sparkles } from 'lucide-react';

export interface ExamDialogProps {
  isOpen: boolean;
  onClose: () => void;
  courses: Array<{
    _id: string;
    title: string;
    totalSemesters?: number;
    semesters?: Array<{
      semesterNumber: number;
      title?: string;
      subjectIds?: any[];
    }>;
    subjectId?: any;
    subjectIds?: any[];
    subjects?: string[];
  }>;
  batches: Array<{
    _id: string;
    name: string;
    courseId?: any;
    semester?: number;
    code?: string;
  }>;
  subjects?: Array<{ _id: string; name: string; code: string; department?: string }>;
  formData: {
    title: string;
    courseId: string;
    batchId: string;
    semester?: number | string;
    subjectId: string;
    scheduleAllSubjects?: boolean;
    spreadConsecutiveDays?: boolean;
    hasPractical: boolean;
    theoryMarks: number;
    practicalMarks: number;
    durationMinutes: number;
    totalMarks: number;
    passingMarks: number;
    startDateTime: string;
    endDateTime: string;
    status: string;
  };
  onFormDataChange: (data: any) => void;
  onSubmit: (e: React.FormEvent, customSubjects?: any[]) => void;
  submitting: boolean;
  error: string | null;
}

export const ExamDialog: React.FC<ExamDialogProps> = ({
  isOpen,
  onClose,
  courses,
  batches,
  subjects = [],
  formData,
  onFormDataChange,
  onSubmit,
  submitting,
  error,
}) => {
  if (!isOpen) return null;

  const selectedCourse = useMemo(
    () => courses.find((c) => c._id === formData.courseId),
    [courses, formData.courseId]
  );

  // Calculate available semesters for the selected course
  const totalSemesters = selectedCourse?.totalSemesters || selectedCourse?.semesters?.length || 8;
  const semesterList = useMemo(() => {
    const list: number[] = [];
    for (let i = 1; i <= Math.max(1, totalSemesters); i++) {
      list.push(i);
    }
    return list;
  }, [totalSemesters]);

  // Filter batches by selected course and semester
  const filteredBatches = useMemo(() => {
    if (!formData.courseId) return batches;
    return batches.filter((b: any) => {
      const bCourseId = typeof b.courseId === 'object' ? b.courseId?._id : b.courseId;
      const matchCourse = !bCourseId || bCourseId === formData.courseId;
      if (!matchCourse) return false;
      if (formData.semester) {
        return !b.semester || Number(b.semester) === Number(formData.semester);
      }
      return true;
    });
  }, [batches, formData.courseId, formData.semester]);

  // Filter subjects strictly by Course and Semester
  const filteredSubjects = useMemo(() => {
    if (!formData.courseId || !selectedCourse) return [];

    const validSubjectIds = new Set<string>();
    const validSubjectNames = new Set<string>();

    const semNum = Number(formData.semester || 1);

    // 1. Look in course.semesters for the selected semester
    if (selectedCourse.semesters && Array.isArray(selectedCourse.semesters)) {
      const semObj = selectedCourse.semesters.find((s: any) => Number(s.semesterNumber) === semNum);
      if (semObj && Array.isArray(semObj.subjectIds) && semObj.subjectIds.length > 0) {
        semObj.subjectIds.forEach((s: any) => {
          if (typeof s === 'object' && s?._id) {
            validSubjectIds.add(s._id.toString());
            if (s.name) validSubjectNames.add(s.name.toLowerCase().trim());
          } else if (typeof s === 'string') {
            validSubjectIds.add(s);
          }
        });
      }
    }

    // 2. If no semester-specific subjects were found, check course-level subjects
    if (validSubjectIds.size === 0 && validSubjectNames.size === 0) {
      if (Array.isArray(selectedCourse.subjectIds) && selectedCourse.subjectIds.length > 0) {
        selectedCourse.subjectIds.forEach((s: any) => {
          if (typeof s === 'object' && s?._id) {
            validSubjectIds.add(s._id.toString());
            if (s.name) validSubjectNames.add(s.name.toLowerCase().trim());
          } else if (typeof s === 'string') {
            validSubjectIds.add(s);
          }
        });
      }
      if (selectedCourse.subjectId) {
        const s = selectedCourse.subjectId;
        if (typeof s === 'object' && s?._id) {
          validSubjectIds.add(s._id.toString());
          if (s.name) validSubjectNames.add(s.name.toLowerCase().trim());
        } else if (typeof s === 'string') {
          validSubjectIds.add(s);
        }
      }
      if (Array.isArray(selectedCourse.subjects) && selectedCourse.subjects.length > 0) {
        selectedCourse.subjects.forEach((name: string) => {
          if (name) validSubjectNames.add(name.toLowerCase().trim());
        });
      }
    }

    // Match with system subjects list
    if (validSubjectIds.size > 0 || validSubjectNames.size > 0) {
      return subjects.filter((s) => {
        const idMatch = validSubjectIds.has(s._id.toString());
        const nameMatch = validSubjectNames.has((s.name || '').toLowerCase().trim());
        return idMatch || nameMatch;
      });
    }

    // Fallback: check matching department
    if (selectedCourse.title) {
      const cTitle = selectedCourse.title.toLowerCase();
      const deptMatches = subjects.filter((s) => {
        const dept = (s.department || '').toLowerCase();
        return dept && (cTitle.includes(dept) || dept.includes(cTitle));
      });
      if (deptMatches.length > 0) return deptMatches;
    }

    // If no course-specific subjects are configured, fallback to global list
    return subjects;
  }, [formData.courseId, formData.semester, selectedCourse, subjects]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 border border-slate-200 max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h3 className="font-bold text-slate-900 font-heading">Schedule Academic Exam</h3>
            <p className="text-xs text-slate-500">Configure course, semester, subject & marks details</p>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={(e) => onSubmit(e, filteredSubjects)} className="space-y-3.5">
          {/* Exam Title */}
          <div>
            <label className="text-xs font-semibold text-slate-700">
              Exam Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => onFormDataChange({ ...formData, title: e.target.value })}
              placeholder="e.g. 1st Semester Midterm Examination"
              className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500"
            />
          </div>

          {/* Course & Semester Selection */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Course Selection */}
            <div>
              <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                <School className="w-3.5 h-3.5 text-indigo-600" />
                <span>Associated Course <span className="text-red-500">*</span></span>
              </label>
              <select
                required
                value={formData.courseId}
                onChange={(e) => {
                  const newCourseId = e.target.value;
                  onFormDataChange({
                    ...formData,
                    courseId: newCourseId,
                    semester: '1',
                    batchId: '',
                    subjectId: '',
                  });
                }}
                className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500 text-slate-700"
              >
                <option value="">-- Choose Course --</option>
                {courses.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>

            {/* Semester Selection */}
            <div>
              <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-indigo-600" />
                <span>Semester (सेमेस्टर) <span className="text-red-500">*</span></span>
              </label>
              <select
                value={formData.semester || '1'}
                disabled={!formData.courseId}
                onChange={(e) => {
                  const newSemester = e.target.value;
                  onFormDataChange({
                    ...formData,
                    semester: newSemester,
                    subjectId: '',
                  });
                }}
                className={`w-full mt-1 px-3 py-2 border rounded-xl text-xs focus:outline-hidden focus:border-indigo-500 transition ${
                  !formData.courseId
                    ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                    : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                {!formData.courseId ? (
                  <option value="">-- Select Course First --</option>
                ) : (
                  semesterList.map((sem) => (
                    <option key={sem} value={sem}>
                      Semester {sem}
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>

          {/* Target Batch / Class */}
          <div>
            <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-500" />
              <span>Target Batch / Class (बैच / क्लास)</span>
            </label>
            <select
              value={formData.batchId}
              onChange={(e) => {
                const newBatchId = e.target.value;
                const chosenBatch = batches.find((b: any) => b._id === newBatchId);
                onFormDataChange({
                  ...formData,
                  batchId: newBatchId,
                  ...(chosenBatch?.semester && { semester: String(chosenBatch.semester) }),
                  ...(chosenBatch?.courseId &&
                    !formData.courseId && {
                      courseId:
                        typeof chosenBatch.courseId === 'object'
                          ? chosenBatch.courseId._id
                          : chosenBatch.courseId,
                    }),
                });
              }}
              className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500 text-slate-700"
            >
              <option value="">All Batches {formData.semester ? `(Semester ${formData.semester})` : ''}</option>
              {filteredBatches.map((b) => (
                <option key={b._id} value={b._id}>
                  {b.name} {b.code ? `(${b.code})` : ''}
                </option>
              ))}
            </select>
          </div>

          {/* DYNAMIC SUBJECT SELECTION (Single Subject or All Subjects of Semester) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
                <span>Subject Selection (विषय चयन) <span className="text-red-500">*</span></span>
              </label>

              {/* Mode switch pills */}
              {formData.courseId && filteredSubjects.length > 0 && (
                <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-[11px] font-semibold">
                  <button
                    type="button"
                    onClick={() =>
                      onFormDataChange({
                        ...formData,
                        scheduleAllSubjects: false,
                        subjectId: formData.subjectId || filteredSubjects[0]?._id || '',
                      })
                    }
                    className={`px-2.5 py-1 rounded-md transition cursor-pointer ${
                      !formData.scheduleAllSubjects
                        ? 'bg-white text-indigo-700 shadow-2xs font-bold'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Single Subject
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onFormDataChange({
                        ...formData,
                        scheduleAllSubjects: true,
                        subjectId: filteredSubjects[0]?._id || '',
                      })
                    }
                    className={`px-2.5 py-1 rounded-md transition cursor-pointer flex items-center gap-1 ${
                      formData.scheduleAllSubjects
                        ? 'bg-indigo-600 text-white shadow-2xs font-bold'
                        : 'text-slate-500 hover:text-indigo-600'
                    }`}
                  >
                    <Sparkles className="w-3 h-3" />
                    All {filteredSubjects.length} Subjects (एक साथ)
                  </button>
                </div>
              )}
            </div>

            {formData.scheduleAllSubjects ? (
              /* ALL SUBJECTS VIEW */
              <div className="p-3.5 bg-gradient-to-br from-indigo-50/70 via-white to-indigo-50/40 border border-indigo-200/80 rounded-2xl space-y-2.5 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-indigo-950 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-indigo-600" />
                    <span>इस सेमेस्टर के सभी {filteredSubjects.length} विषयों का शेड्यूल एक साथ बनेगा:</span>
                  </span>
                  <span className="text-[10px] font-bold text-indigo-700 bg-indigo-100/70 px-2 py-0.5 rounded-full border border-indigo-200">
                    Bulk Schedule Mode
                  </span>
                </div>

                {filteredSubjects.length === 0 ? (
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs">
                    ⚠️ इस सेमेस्टर में कोई विषय नहीं मिले। कृपया कोर्स में विषय जोड़ें या Single Subject चुनें।
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-40 overflow-y-auto pr-1">
                      {filteredSubjects.map((s, idx) => (
                        <div
                          key={s._id}
                          className="flex items-center gap-2 bg-white px-2.5 py-1.5 rounded-xl border border-indigo-100/80 shadow-2xs text-xs"
                        >
                          <span className="w-5 h-5 rounded-lg bg-indigo-50 border border-indigo-100 text-indigo-700 font-bold text-[10px] flex items-center justify-center shrink-0">
                            {idx + 1}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold text-slate-800 truncate">{s.name}</p>
                            <p className="text-[10px] text-slate-400 font-mono">{s.code}</p>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Consecutive Days Option */}
                    <div className="pt-2 border-t border-indigo-100/80 flex items-center justify-between">
                      <label className="flex items-center gap-2 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={Boolean(formData.spreadConsecutiveDays)}
                          onChange={(e) =>
                            onFormDataChange({
                              ...formData,
                              spreadConsecutiveDays: e.target.checked,
                            })
                          }
                          className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                        />
                        <span className="text-xs text-indigo-950 font-medium">
                          Schedule on consecutive days (+1 दिन प्रति विषय)
                        </span>
                      </label>
                      <span className="text-[10px] text-indigo-600 font-semibold bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-100">
                        {formData.spreadConsecutiveDays ? '📅 Day 1, Day 2, Day 3...' : '📅 All on Same Date'}
                      </span>
                    </div>
                  </>
                )}
              </div>
            ) : (
              /* SINGLE SUBJECT DROPDOWN */
              <div>
                <select
                  required={!formData.scheduleAllSubjects}
                  value={formData.subjectId}
                  disabled={!formData.courseId}
                  onChange={(e) => onFormDataChange({ ...formData, subjectId: e.target.value })}
                  className={`w-full mt-1 px-3 py-2 border rounded-xl text-xs focus:outline-hidden focus:border-indigo-500 transition ${
                    !formData.courseId
                      ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                      : 'bg-white text-slate-800 border-slate-200'
                  }`}
                >
                  {!formData.courseId ? (
                    <option value="">-- Pehle Course aur Semester select karein --</option>
                  ) : filteredSubjects.length === 0 ? (
                    <option value="">-- Is Semester me koi Subject nahi mila --</option>
                  ) : (
                    <>
                      <option value="">-- Choose Subject ({filteredSubjects.length} available) --</option>
                      {filteredSubjects.map((s) => (
                        <option key={s._id} value={s._id}>
                          {s.name} ({s.code})
                        </option>
                      ))}
                    </>
                  )}
                </select>
                {formData.courseId && filteredSubjects.length > 0 && (
                  <p className="text-[10px] text-emerald-600 font-medium mt-1">
                    ✓ Showing {filteredSubjects.length} subject(s) for {selectedCourse?.title} - Semester {formData.semester || 1}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Practical Exam Toggle Box */}
          <div className="p-3 bg-indigo-50/50 border border-indigo-100 rounded-2xl space-y-2">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={formData.hasPractical}
                onChange={(e) => {
                  const checked = e.target.checked;
                  const total = formData.totalMarks || 100;
                  const p = checked ? (formData.practicalMarks || 30) : 0;
                  const t = checked ? Math.max(1, total - p) : total;
                  onFormDataChange({
                    ...formData,
                    hasPractical: checked,
                    practicalMarks: p,
                    theoryMarks: t,
                    totalMarks: checked ? t + p : total,
                  });
                }}
                className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
              />
              <span className="text-xs font-semibold text-indigo-950 flex items-center gap-1.5">
                <FlaskConical className="w-3.5 h-3.5 text-indigo-600" />
                <span>Includes Practical / Viva Exam? (प्रैक्टिकल भी है?)</span>
              </span>
            </label>

            {formData.hasPractical && (
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="text-[11px] font-semibold text-slate-700">Theory Marks (थ्योरी)</label>
                  <input
                    type="number"
                    min={1}
                    value={formData.theoryMarks}
                    onChange={(e) => {
                      const t = Number(e.target.value);
                      onFormDataChange({
                        ...formData,
                        theoryMarks: t,
                        totalMarks: t + Number(formData.practicalMarks || 0),
                      });
                    }}
                    className="w-full mt-1 px-2.5 py-1.5 border border-indigo-200 rounded-xl text-xs bg-white focus:outline-hidden focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-700">Practical Marks (प्रैक्टिकल)</label>
                  <input
                    type="number"
                    min={0}
                    value={formData.practicalMarks}
                    onChange={(e) => {
                      const p = Number(e.target.value);
                      onFormDataChange({
                        ...formData,
                        practicalMarks: p,
                        totalMarks: Number(formData.theoryMarks || 0) + p,
                      });
                    }}
                    className="w-full mt-1 px-2.5 py-1.5 border border-indigo-200 rounded-xl text-xs bg-white focus:outline-hidden focus:border-indigo-500"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-xs font-semibold text-slate-700">Duration (min) <span className="text-red-500">*</span></label>
              <input
                type="number"
                required
                min={15}
                value={formData.durationMinutes}
                onChange={(e) => onFormDataChange({ ...formData, durationMinutes: Number(e.target.value) })}
                className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700">Total Marks <span className="text-red-500">*</span></label>
              <input
                type="number"
                required
                min={1}
                value={formData.totalMarks}
                disabled={formData.hasPractical}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  onFormDataChange({
                    ...formData,
                    totalMarks: val,
                    theoryMarks: val,
                  });
                }}
                className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500 disabled:bg-slate-50"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700">Passing Mark <span className="text-red-500">*</span></label>
              <input
                type="number"
                required
                min={1}
                value={formData.passingMarks}
                onChange={(e) => onFormDataChange({ ...formData, passingMarks: Number(e.target.value) })}
                className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700">Start Time <span className="text-red-500">*</span></label>
              <input
                type="datetime-local"
                required
                value={formData.startDateTime}
                onChange={(e) => onFormDataChange({ ...formData, startDateTime: e.target.value })}
                className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500 text-slate-700"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700">End Time <span className="text-red-500">*</span></label>
              <input
                type="datetime-local"
                required
                value={formData.endDateTime}
                onChange={(e) => onFormDataChange({ ...formData, endDateTime: e.target.value })}
                className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500 text-slate-700"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">Status</label>
            <select
              value={formData.status}
              onChange={(e) => onFormDataChange({ ...formData, status: e.target.value })}
              className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500 text-slate-700"
            >
              <option value="SCHEDULED">Scheduled</option>
              <option value="ACTIVE">Active (Ongoing)</option>
              <option value="COMPLETED">Completed</option>
            </select>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl text-xs font-semibold hover:bg-slate-50 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || (formData.scheduleAllSubjects && filteredSubjects.length === 0)}
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-sm shadow-indigo-600/30 transition cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
            >
              {formData.scheduleAllSubjects && <Sparkles className="w-3.5 h-3.5" />}
              {submitting
                ? formData.scheduleAllSubjects
                  ? `Scheduling ${filteredSubjects.length} Exams...`
                  : 'Scheduling...'
                : formData.scheduleAllSubjects
                ? `Schedule All ${filteredSubjects.length} Exams`
                : 'Schedule Exam'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ExamDialog;
