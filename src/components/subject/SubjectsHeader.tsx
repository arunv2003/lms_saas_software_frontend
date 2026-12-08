import React from 'react';
import { Plus, Search, BookOpen, Layers } from 'lucide-react';
import { useAppSelector } from '../../store/index.js';

export interface SubjectsHeaderProps {
  search: string;
  onSearchChange: (value: string) => void;
  totalSubjects?: number;
  onOpenCreateModal: () => void;
}

export const SubjectsHeader: React.FC<SubjectsHeaderProps> = ({
  search,
  onSearchChange,
  totalSubjects,
  onOpenCreateModal,
}) => {
  const tenant = useAppSelector((state) => state.auth.tenant);
  const isCollege =
    tenant?.academicClassification === 'COLLEGE' ||
    tenant?.instituteType === 'COLLEGE' ||
    tenant?.instituteType === 'UNIVERSITY';

  return (
    <>
      <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 font-heading flex items-center gap-2">
              <Layers className="w-6 h-6 text-indigo-600" />
              <span>{isCollege ? 'Subjects' : 'Subjects'}</span>
            </h1>
           
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {isCollege
              ? 'Master repository of departmental theory papers and practicals to be mapped into degree course semesters.'
              : 'Create class subjects, assign syllabus books, and configure teaching period timetable.'}
          </p>
        </div>

        <button
          onClick={onOpenCreateModal}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-sm shadow-indigo-600/30 transition self-start sm:self-auto cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>New Subject</span>
        </button>
      </div>

      <div className="p-4 border-b border-slate-200 bg-slate-50/50 flex items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search subjects by name or code..."
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-white rounded-xl border border-slate-200 focus:outline-hidden focus:border-indigo-500 transition"
          />
        </div>
       
      </div>
    </>
  );
};

export default SubjectsHeader;

