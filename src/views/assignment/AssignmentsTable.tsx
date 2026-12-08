import React from 'react';
import { Calendar, Clock, FileText, Trash2, Plus, Award } from 'lucide-react';

export interface AssignmentItem {
  _id: string;
  title: string;
  description?: string;
  courseId?: { _id: string; title: string };
  batchId?: { _id: string; name: string; code?: string };
  dueDate: string;
  maxScore: number;
  attachmentUrls?: string[];
  createdAt: string;
}

export interface AssignmentsTableProps {
  assignments: AssignmentItem[];
  loading: boolean;
  onDeleteAssignment: (id: string) => void;
  onOpenCreateModal?: () => void;
  onOpenMarksModal?: (assignment: AssignmentItem) => void;
}

export const AssignmentsTable: React.FC<AssignmentsTableProps> = ({
  assignments,
  loading,
  onDeleteAssignment,
  onOpenCreateModal,
  onOpenMarksModal,
}) => {
  if (loading) {
    return (
      <div className="p-12 text-center text-slate-400 text-sm flex items-center justify-center gap-2">
        <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <span>Loading assignments & homework...</span>
      </div>
    );
  }

  if (assignments.length === 0) {
    return (
      <div className="p-12 text-center flex flex-col items-center justify-center">
        <FileText className="w-12 h-12 text-slate-300 mb-3" />
        <p className="font-semibold text-slate-700">No assignments created</p>
        <p className="text-xs text-slate-400 mt-1 max-w-sm">
          Issue assignments and homework for students to submit and grade their performance.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-slate-50/75 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
            <th className="py-3 px-4">Title & Course</th>
            <th className="py-3 px-4">Batch / Class</th>
            <th className="py-3 px-4">Submission Due Date</th>
            <th className="py-3 px-4">Max Marks</th>
            <th className="py-3 px-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-xs">
          {assignments.map((assignment) => {
            const dueDate = new Date(assignment.dueDate);
            const isOverdue = dueDate.getTime() < Date.now();

            return (
              <tr key={assignment._id} className="hover:bg-slate-50/60 transition">
                {/* Title & Course */}
                <td className="py-3.5 px-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900">{assignment.title}</p>
                      {assignment.courseId?.title ? (
                        <p className="text-[11px] text-indigo-600 font-medium">
                          {assignment.courseId.title}
                        </p>
                      ) : (
                        <p className="text-[11px] text-slate-400">All Courses / Subjects</p>
                      )}
                    </div>
                  </div>
                </td>

                {/* Batch */}
                <td className="py-3.5 px-4">
                  <span className="font-medium text-slate-800">
                    {assignment.batchId?.name || 'All Batches / Classes'}
                  </span>
                  {assignment.batchId?.code && (
                    <span className="ml-1.5 font-mono text-[10px] text-slate-400">
                      ({assignment.batchId.code})
                    </span>
                  )}
                </td>

                {/* Due Date */}
                <td className="py-3.5 px-4">
                  <div className="flex items-center gap-1.5 text-slate-700">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span className={isOverdue ? 'text-amber-600 font-medium' : ''}>
                      {dueDate.toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mt-0.5">
                    <Clock className="w-3 h-3 text-slate-300" />
                    <span>
                      {dueDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </td>

                {/* Max Marks */}
                <td className="py-3.5 px-4">
                  <span className="text-slate-800 font-semibold">{assignment.maxScore} Marks</span>
                </td>

                {/* Actions */}
                <td className="py-3.5 px-4 text-right">
                  <div className="flex items-center justify-end gap-1.5">
                    {onOpenMarksModal && (
                      <button
                        onClick={() => onOpenMarksModal(assignment)}
                        className="flex items-center gap-1 px-2.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-xs font-semibold cursor-pointer transition"
                        title="Upload / Enter Student Marks"
                      >
                        <Award className="w-3.5 h-3.5" />
                        <span>Marks Entry</span>
                      </button>
                    )}
                    <button
                      onClick={() => onDeleteAssignment(assignment._id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                      title="Delete assignment"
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

export default AssignmentsTable;
