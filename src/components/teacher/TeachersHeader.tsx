import React from 'react';
import { Plus, Search, GraduationCap, Building2 } from 'lucide-react';
import { useAppSelector } from '../../store/index.js';

export interface TeachersHeaderProps {
  search: string;
  onSearchChange: (value: string) => void;
  onOpenCreateModal: () => void;
  totalTeachers?: number;
}

export const TeachersHeader: React.FC<TeachersHeaderProps> = ({
  search,
  onSearchChange,
  onOpenCreateModal,
  totalTeachers,
}) => {
  const tenant = useAppSelector((state) => state.auth.tenant);
  const isCollege =
    tenant?.academicClassification === 'COLLEGE' ||
    tenant?.instituteType === 'COLLEGE' ||
    tenant?.instituteType === 'UNIVERSITY';

  return (
    <>
      {/* Attached Header: Title, Description & Action */}
      <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 font-heading">
              {isCollege ? 'Departments' : 'Teachers'}
            </h1>
           
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {isCollege
              ? 'Manage professors, associate professors, HODs, and departmental faculty allocations.'
              : 'Manage school teachers, assign primary & senior class teachers, and track workloads.'}
          </p>
        </div>

        <button
          onClick={onOpenCreateModal}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-sm shadow-indigo-600/30 transition self-start sm:self-auto cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>{isCollege ? 'Add Faculty Member' : 'Add Teacher'}</span>
        </button>
      </div>

      {/* Attached Controls: Search Bar */}
      <div className="p-4 border-b border-slate-200 bg-slate-50/50 flex items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search teachers by name or email..."
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-white rounded-xl border border-slate-200 focus:outline-hidden focus:border-indigo-500 transition"
          />
        </div>
      </div>
    </>
  );
};

export default TeachersHeader;
