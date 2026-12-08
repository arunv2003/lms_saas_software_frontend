import React from 'react';
import { Plus, Building2, GraduationCap } from 'lucide-react';
import { useAppSelector } from '../../store/index.js';

export interface BatchesHeaderProps {
  totalBatches?: number;
  onOpenCreateModal: () => void;
}

export const BatchesHeader: React.FC<BatchesHeaderProps> = ({
  totalBatches,
  onOpenCreateModal,
}) => {
  const tenant = useAppSelector((state) => state.auth.tenant);
  const isCollege =
    tenant?.academicClassification === 'COLLEGE' ||
    tenant?.instituteType === 'COLLEGE' ||
    tenant?.instituteType === 'UNIVERSITY';

  return (
    <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <div className="flex items-center gap-2.5">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 font-heading">
            {isCollege ? 'Semesters & Academic Batches' : 'Classes & Sections (LKG - 12th)'}
          </h1>
        </div>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          {isCollege
            ? 'Organize students into degree course semesters (Sem 1-8), lecture divisions, and active cohorts.'
            : 'Organize students into classes (Playgroup, Nursery, LKG-UKG, Classes 1st-12th) and assign class teachers.'}
        </p>
      </div>

      <button
        onClick={onOpenCreateModal}
        className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-sm shadow-indigo-600/30 transition self-start sm:self-auto cursor-pointer shrink-0"
      >
        <Plus className="w-4 h-4" />
        <span>{isCollege ? 'New Division / Batch' : 'New Class / Section'}</span>
      </button>
    </div>
  );
};

export default BatchesHeader;
