import React from 'react';
import { CalendarDays, Trash2, Users, BookOpen, Layers, Check } from 'lucide-react';

export interface BatchItem {
  _id: string;
  name: string;
  code: string;
  courseId?: {
    _id: string;
    title: string;
    slug: string;
    totalSemesters?: number;
    semesters?: Array<{
      semesterNumber: number;
      subjectIds?: Array<{
        _id: string;
        name: string;
        code: string;
        department?: string;
      }>;
    }>;
  };
  semester?: number;
  academicYear?: string;
  section?: string;
  startDate: string;
  endDate: string;
  status: string;
  maxStudents: number;
  enrolledStudentsCount: number;
}

export interface BatchesTableProps {
  batches: BatchItem[];
  loading: boolean;
  onDeleteBatch: (id: string) => void;
}

export const BatchesTable: React.FC<BatchesTableProps> = ({
  batches,
  loading,
  onDeleteBatch,
}) => {
  if (loading) {
    return (
      <div className="p-12 text-center text-slate-400 text-sm">
        Loading academic batches...
      </div>
    );
  }

  if (batches.length === 0) {
    return (
      <div className="py-12 flex flex-col items-center justify-center text-center p-4">
        <CalendarDays className="w-12 h-12 text-slate-300 mb-3" />
        <p className="text-base font-semibold text-slate-700">No batches created</p>
        <p className="text-xs text-slate-400 mt-1 max-w-sm">
          Create an academic batch cohort to enroll students and manage terms.
        </p>
      </div>
    );
  }

  return (
    <div className="p-5">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {batches.map((batch) => {
          const semNum = batch.semester || 1;
          const semData = batch.courseId?.semesters?.find((s) => s.semesterNumber === semNum);
          const semesterSubjects = semData?.subjectIds || [];

          return (
            <div
              key={batch._id}
              className="bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition p-5 space-y-4 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-[11px] font-bold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-md">
                    {batch.code}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      batch.status === 'ACTIVE'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {batch.status}
                  </span>
                </div>

                <h3 className="font-bold text-slate-900 text-base font-heading">{batch.name}</h3>

                {/* Course & Semester Link Badge */}
                {batch.courseId ? (
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100">
                      <BookOpen className="w-3 h-3 text-indigo-500" />
                      <span>{batch.courseId.title}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                      Semester {batch.semester || 1}
                    </span>
                    {batch.section && (
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-medium bg-slate-100 text-slate-700 border border-slate-200">
                        Sec {batch.section}
                      </span>
                    )}
                  </div>
                ) : null}

                {/* Semester Subjects preview */}
                {semesterSubjects.length > 0 && (
                  <div className="mt-3 p-2.5 bg-slate-50/80 border border-slate-100 rounded-xl space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-slate-600 flex items-center gap-1">
                        <Layers className="w-3 h-3 text-indigo-500" />
                        <span>Semester {semNum} Subjects ({semesterSubjects.length})</span>
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {semesterSubjects.slice(0, 4).map((sub: any) => (
                        <span
                          key={sub._id || sub}
                          className="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-white border border-slate-200 rounded-sm text-[10px] text-slate-700 font-medium"
                        >
                          <Check className="w-2.5 h-2.5 text-emerald-500" />
                          <span>{sub.name || sub}</span>
                        </span>
                      ))}
                      {semesterSubjects.length > 4 && (
                        <span className="text-[10px] text-slate-400 font-medium self-center">
                          +{semesterSubjects.length - 4} more
                        </span>
                      )}
                    </div>
                  </div>
                )}

                <div className="mt-3 space-y-1.5 text-xs text-slate-500">
                  <div className="flex items-center justify-between">
                    <span>Start Date:</span>
                    <span className="font-medium text-slate-700">
                      {new Date(batch.startDate).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>End Date:</span>
                    <span className="font-medium text-slate-700">
                      {new Date(batch.endDate).toLocaleDateString()}
                    </span>
                  </div>
                  {batch.academicYear && (
                    <div className="flex items-center justify-between">
                      <span>Academic Session:</span>
                      <span className="font-medium text-slate-700">{batch.academicYear}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs text-slate-600">
                  <Users className="w-3.5 h-3.5 text-slate-400" />
                  <span className="font-semibold text-slate-900">{batch.enrolledStudentsCount || 0}</span>
                  <span className="text-slate-400">/ {batch.maxStudents} max</span>
                </div>
                <button
                  onClick={() => onDeleteBatch(batch._id)}
                  className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                  title="Delete Batch"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default BatchesTable;
