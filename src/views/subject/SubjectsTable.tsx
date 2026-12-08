import React from 'react';
import { BookOpen, Edit2, Trash2, Layers } from 'lucide-react';

export interface SubjectItem {
  _id: string;
  name: string;
  code: string;
  department: string;
  description?: string;
  createdAt?: string;
}

export interface SubjectsTableProps {
  subjects: SubjectItem[];
  loading: boolean;
  onEditSubject: (subject: SubjectItem) => void;
  onDeleteSubject: (id: string) => void;
}

export const SubjectsTable: React.FC<SubjectsTableProps> = ({
  subjects,
  loading,
  onEditSubject,
  onDeleteSubject,
}) => {
  if (loading) {
    return (
      <div className="p-12 text-center text-slate-400 text-sm">
        Loading subjects directory...
      </div>
    );
  }

  if (subjects.length === 0) {
    return (
      <div className="py-12 flex flex-col items-center justify-center text-center p-4">
        <BookOpen className="w-12 h-12 text-slate-300 mb-3" />
        <p className="text-base font-semibold text-slate-700">No subjects created yet</p>
        <p className="text-xs text-slate-400 mt-1 max-w-sm">
          Add subjects for this institute so they can be assigned to courses, faculty teachers, and batches.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-slate-50/75 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
            <th className="py-3 px-4">Subject Name</th>
            <th className="py-3 px-4">Subject Code</th>
         
            <th className="py-3 px-4">Created Date</th>
            <th className="py-3 px-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-xs">
          {subjects.map((sub) => (
            <tr key={sub._id} className="hover:bg-slate-50/50 transition">
              {/* Subject Name */}
              <td className="py-3.5 px-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
                    <Layers className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-bold text-slate-900 text-sm font-heading">
                      {sub.name}
                    </p>
                  </div>
                </div>
              </td>

              {/* Subject Code */}
              <td className="py-3.5 px-4 whitespace-nowrap">
                <span className="font-mono text-[11px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-md uppercase">
                  {sub.code}
                </span>
              </td>


            

              {/* Created Date */}
              <td className="py-3.5 px-4 whitespace-nowrap text-slate-500">
                {sub.createdAt
                  ? new Date(sub.createdAt).toLocaleDateString()
                  : '-'}
              </td>

              {/* Actions */}
              <td className="py-3.5 px-4 text-right whitespace-nowrap">
                <div className="flex items-center justify-end gap-1">
                  <button
                    onClick={() => onEditSubject(sub)}
                    className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition cursor-pointer"
                    title="Edit Subject"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onDeleteSubject(sub._id)}
                    className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                    title="Delete Subject"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default SubjectsTable;
