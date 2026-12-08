import React from 'react';
import {
  Calendar,
  Clock,
  FileCheck2,
  Trash2,
  Plus,
  Award,
  BookOpen,
  FlaskConical,
  UserCheck,
  TrendingUp,
  CheckCircle2,
  FileSpreadsheet,
  Upload,
} from 'lucide-react';

export interface ExamItem {
  _id: string;
  title: string;
  courseId?: { _id: string; title: string };
  batchId?: { _id: string; name: string; code?: string };
  subjectId?: { _id: string; name: string; code: string };
  hasPractical?: boolean;
  theoryMarks?: number;
  practicalMarks?: number;
  durationMinutes: number;
  totalMarks: number;
  passingMarks: number;
  startDateTime: string;
  endDateTime: string;
  status: string;
  createdBy?: { _id: string; firstName: string; lastName: string; role: string; email?: string };
  stats?: {
    totalEvaluated: number;
    passedCount: number;
    failedCount: number;
    averagePercentage: number | null;
    lastGradedBy?: { _id: string; firstName: string; lastName: string; role: string } | null;
    lastGradedAt?: string | null;
  };
}

export interface ExamsTableProps {
  exams: ExamItem[];
  loading: boolean;
  onDeleteExam: (id: string) => void;
  onOpenCreateModal?: () => void;
  onOpenMarksModal?: (exam: ExamItem) => void;
  onDownloadMarksExcel?: (exam: ExamItem) => void;
  onUploadMarksExcel?: (exam: ExamItem, file: File) => void;
}

export const ExamsTable: React.FC<ExamsTableProps> = ({
  exams,
  loading,
  onDeleteExam,
  onOpenCreateModal,
  onOpenMarksModal,
  onDownloadMarksExcel,
  onUploadMarksExcel,
}) => {
  if (loading) {
    return (
      <div className="p-12 text-center text-slate-400 text-sm flex items-center justify-center gap-2">
        <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <span>Loading scheduled assessments...</span>
      </div>
    );
  }

  if (exams.length === 0) {
    return (
      <div className="p-12 text-center flex flex-col items-center justify-center">
        <FileCheck2 className="w-12 h-12 text-slate-300 mb-3" />
        <p className="font-semibold text-slate-700">No exams scheduled</p>
        <p className="text-xs text-slate-400 mt-1 max-w-sm">
          Create an exam to assess enrolled students and generate digital scorecards.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-slate-50/75 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
            <th className="py-3 px-4">Exam Title, Subject & Course</th>
            <th className="py-3 px-4">Batch / Class</th>
            <th className="py-3 px-4">Subject Marks</th>
            <th className="py-3 px-4">Created By</th>
            <th className="py-3 px-4">Results & % Score</th>
            <th className="py-3 px-4 text-center">Status</th>
            <th className="py-3 px-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-xs">
          {exams.map((exam) => {
            const startDate = new Date(exam.startDateTime);
            const isScheduled = exam.status === 'SCHEDULED';
            const isActive = exam.status === 'ACTIVE';
            const hasStats = Boolean(exam.stats && exam.stats.totalEvaluated > 0);

            return (
              <tr key={exam._id} className="hover:bg-slate-50/60 transition">
                {/* Title, Subject & Course */}
                <td className="py-3.5 px-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
                      <Award className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900">{exam.title}</p>
                      <div className="flex items-center gap-1.5 flex-wrap mt-0.5">
                        {exam.subjectId ? (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[10px] font-semibold border border-indigo-100">
                            <BookOpen className="w-2.5 h-2.5" />
                            {exam.subjectId.name} ({exam.subjectId.code})
                          </span>
                        ) : exam.courseId?.title ? (
                          <span className="text-[11px] text-indigo-600 font-medium">
                            {exam.courseId.title}
                          </span>
                        ) : (
                          <span className="text-[11px] text-slate-400">All Subjects</span>
                        )}

                        {exam.hasPractical && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-amber-50 text-amber-700 text-[10px] font-bold border border-amber-200">
                            <FlaskConical className="w-2.5 h-2.5" />
                            Theory + Practical
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </td>

                {/* Batch */}
                <td className="py-3.5 px-4">
                  <span className="font-medium text-slate-800">
                    {exam.batchId?.name || 'All Batches'}
                  </span>
                  {exam.batchId?.code && (
                    <span className="ml-1.5 font-mono text-[10px] text-slate-400">
                      ({exam.batchId.code})
                    </span>
                  )}
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {startDate.toLocaleDateString()}
                  </p>
                </td>

                {/* Marks Breakdown */}
                <td className="py-3.5 px-4">
                  <div className="flex items-center gap-1.5">
                    <span className="text-slate-800 font-semibold">{exam.totalMarks} Marks</span>
                    <span className="text-[10px] text-slate-400">(Pass: {exam.passingMarks})</span>
                  </div>
                  {exam.hasPractical ? (
                    <p className="text-[10px] text-indigo-600 font-medium mt-0.5">
                      Theory: {exam.theoryMarks} | Lab: {exam.practicalMarks}
                    </p>
                  ) : (
                    <p className="text-[11px] text-slate-400 mt-0.5">{exam.durationMinutes} mins</p>
                  )}
                </td>

                {/* Created By (किसने बनाया) */}
                <td className="py-3.5 px-4">
                  {exam.createdBy ? (
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-700 font-bold text-[10px] shrink-0">
                        {exam.createdBy.firstName?.[0] || 'U'}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-800 text-xs truncate max-w-[120px]">
                          {exam.createdBy.firstName} {exam.createdBy.lastName}
                        </p>
                        <span className="text-[10px] text-slate-400 capitalize block truncate">
                          {exam.createdBy.role?.replace(/_/g, ' ') || 'Instructor'}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <span className="text-slate-400 text-xs">-</span>
                  )}
                </td>

                {/* Results & % Score (कितना % बना) */}
                <td className="py-3.5 px-4">
                  {hasStats ? (
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-bold text-xs bg-emerald-100 text-emerald-800 border border-emerald-200">
                          <TrendingUp className="w-3 h-3 text-emerald-600" />
                          Avg: {exam.stats?.averagePercentage}%
                        </span>
                        <span className="text-[10px] text-slate-400">
                          ({exam.stats?.totalEvaluated} students)
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-500 mt-1 flex items-center gap-2">
                        <span className="text-emerald-700 font-semibold">{exam.stats?.passedCount} Pass</span>
                        <span>•</span>
                        <span className="text-rose-600 font-semibold">{exam.stats?.failedCount} Fail</span>
                      </div>
                      {exam.stats?.lastGradedBy && (
                        <p className="text-[9px] text-slate-400 mt-0.5 truncate max-w-[150px]">
                          Marks uploaded by: <strong className="text-slate-600">{exam.stats.lastGradedBy.firstName}</strong>
                        </p>
                      )}
                    </div>
                  ) : (
                    <span className="inline-block px-2.5 py-1 rounded-lg text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                      Marks Pending
                    </span>
                  )}
                </td>

                {/* Status Badge */}
                <td className="py-3.5 px-4 text-center">
                  <span
                    className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                      isActive
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200 animate-pulse'
                        : isScheduled
                        ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                        : 'bg-slate-100 text-slate-600 border-slate-200'
                    }`}
                  >
                    {exam.status}
                  </span>
                </td>

                {/* Actions */}
                <td className="py-3.5 px-4 text-right">
                  <div className="flex items-center justify-end gap-1.5 flex-wrap">
                    {onDownloadMarksExcel && (
                      <button
                        onClick={() => onDownloadMarksExcel(exam)}
                        className="flex items-center gap-1 px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-semibold shadow-xs cursor-pointer transition"
                        title="Download student marks Excel format with enrolled students"
                      >
                        <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Format</span>
                      </button>
                    )}

                    {onUploadMarksExcel && (
                      <label
                        className="flex items-center gap-1 px-2.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-xl text-xs font-semibold shadow-xs cursor-pointer transition"
                        title="Upload marks Excel sheet for this exam"
                      >
                        <Upload className="w-3.5 h-3.5 text-indigo-600" />
                        <span>Upload Marks</span>
                        <input
                          type="file"
                          accept=".xlsx, .xls, .csv"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) {
                              onUploadMarksExcel(exam, f);
                              e.target.value = '';
                            }
                          }}
                        />
                      </label>
                    )}

                    {onOpenMarksModal && (
                      <button
                        onClick={() => onOpenMarksModal(exam)}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-xs cursor-pointer transition"
                        title="Upload / Enter Student Marks via Excel"
                      >
                        <Award className="w-3.5 h-3.5" />
                        <span>Marks Entry</span>
                      </button>
                    )}

                    <button
                      onClick={() => onDeleteExam(exam._id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                      title="Cancel exam"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default ExamsTable;