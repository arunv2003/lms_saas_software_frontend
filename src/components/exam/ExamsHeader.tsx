import React from 'react';
import { Plus, Search, Filter, FileSpreadsheet, Upload } from 'lucide-react';
import { useAppSelector } from '../../store/index.js';

export interface ExamsHeaderProps {
  search: string;
  onSearchChange: (value: string) => void;
  statusFilter: string;
  onStatusFilterChange: (status: string) => void;
  courseFilter?: string;
  onCourseFilterChange?: (courseId: string) => void;
  courses?: Array<{ _id: string; title: string }>;
  totalExams: number;
  onOpenCreateModal: () => void;
  onDownloadExcelTemplate?: () => void;
  onUploadExcel?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  importing?: boolean;
}

export const ExamsHeader: React.FC<ExamsHeaderProps> = ({
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  courseFilter = '',
  onCourseFilterChange,
  courses = [],
  totalExams,
  onOpenCreateModal,
  onDownloadExcelTemplate,
  onUploadExcel,
  importing,
}) => {
  const tenant = useAppSelector((state) => state.auth.tenant);
  const isCollege =
    tenant?.academicClassification === 'COLLEGE' ||
    tenant?.instituteType === 'COLLEGE' ||
    tenant?.instituteType === 'UNIVERSITY';

  return (
    <>
      {/* 1. Attached Header: Title, Description & Main Action */}
      <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 font-heading">
              Exam & Marksheet
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {isCollege
              ? 'Schedule internal sessional tests, end-semester university exams, and compile credits & CGPA.'
              : 'Schedule periodic unit tests, term exams, enter subject marks, and issue digital report cards.'}
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto shrink-0 flex-wrap">
          {onDownloadExcelTemplate && (
            <button
              onClick={onDownloadExcelTemplate}
              type="button"
              className="flex items-center gap-1.5 px-3 py-2 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold shadow-xs transition cursor-pointer"
              title="Download student marks Excel format (.xlsx) with Roll No, Name, and Subject Marks"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
              <span>Student Marks Format</span>
            </button>
          )}

          {onUploadExcel && (
            <label className="flex items-center gap-1.5 px-3 py-2 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 rounded-xl text-xs font-semibold shadow-xs transition cursor-pointer">
              <Upload className="w-4 h-4 text-indigo-600" />
              <span>{importing ? 'Uploading Marks...' : 'Upload Student Marks'}</span>
              <input
                type="file"
                accept=".xlsx, .xls, .csv"
                onChange={onUploadExcel}
                disabled={importing}
                className="hidden"
              />
            </label>
          )}

          <button
            onClick={onOpenCreateModal}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-sm shadow-indigo-600/30 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{isCollege ? 'Schedule Exam' : 'Schedule Exam'}</span>
          </button>
        </div>
      </div>

      {/* 2. Attached Controls: Search Bar & Filters */}
      <div className="p-3.5 border-b border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search exams by title, batch..."
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-white rounded-xl border border-slate-200 focus:outline-hidden focus:border-indigo-500 transition text-slate-700"
          />
        </div>

        {/* Filters Group */}
        <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end flex-wrap">
          {/* Course Filter */}
          {courses.length > 0 && onCourseFilterChange && (
            <div className="flex items-center gap-1.5">
              <label className="text-xs font-medium text-slate-500">Course:</label>
              <select
                value={courseFilter}
                onChange={(e) => onCourseFilterChange(e.target.value)}
                className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:outline-hidden focus:border-indigo-500 cursor-pointer text-slate-700 min-w-[120px] max-w-[180px] truncate"
              >
                <option value="">All Courses</option>
                {courses.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Status Filter */}
          <div className="flex items-center gap-1.5">
            <label className="text-xs font-medium text-slate-500">Status:</label>
            <select
              value={statusFilter}
              onChange={(e) => onStatusFilterChange(e.target.value)}
              className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:outline-hidden focus:border-indigo-500 cursor-pointer text-slate-700 min-w-[110px]"
            >
              <option value="ALL">All Statuses</option>
              <option value="SCHEDULED">Scheduled</option>
              <option value="ACTIVE">Active</option>
              <option value="COMPLETED">Completed</option>
            </select>
          </div>
        </div>
      </div>
    </>
  );
};

export default ExamsHeader;
