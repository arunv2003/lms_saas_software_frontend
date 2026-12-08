import React from 'react';
import { Plus, Search, Download, GraduationCap, Building2, FileSpreadsheet, Upload } from 'lucide-react';
import { useAppSelector } from '../../store/index.js';

export interface StudentsHeaderProps {
  search: string;
  onSearchChange: (value: string) => void;
  statusFilter: string;
  onStatusFilterChange: (status: string) => void;
  onExportCSV: () => void;
  onOpenCreateModal: () => void;
  onDownloadExcelTemplate?: () => void;
  onUploadExcel?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  importing?: boolean;
  totalStudents?: number;
}

export const StudentsHeader: React.FC<StudentsHeaderProps> = ({
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  onExportCSV,
  onOpenCreateModal,
  onDownloadExcelTemplate,
  onUploadExcel,
  importing,
  totalStudents,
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
              {isCollege ? 'College Students' : 'School Students'}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {isCollege
              ? 'Manage student university enrollment, registration numbers, degree tracks, and semester rosters.'
              : 'Manage student admissions from Nursery/LKG to 12th, class sections, roll numbers, and parent contacts.'}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto shrink-0 flex-wrap">
          {onDownloadExcelTemplate && (
            <button
              onClick={onDownloadExcelTemplate}
              type="button"
              className="flex items-center gap-1.5 px-3 py-2 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold shadow-xs transition cursor-pointer"
              title="Download Excel admission format template (.xlsx)"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
              <span>Excel Format</span>
            </button>
          )}

          {onUploadExcel && (
            <label className="flex items-center gap-1.5 px-3 py-2 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 rounded-xl text-xs font-semibold shadow-xs transition cursor-pointer">
              <Upload className="w-4 h-4 text-indigo-600" />
              <span>{importing ? 'Importing...' : 'Upload Excel'}</span>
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
            onClick={onExportCSV}
            className="flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-50 shadow-xs transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={onOpenCreateModal}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-sm shadow-indigo-600/30 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{isCollege ? 'Enroll Candidate' : 'New Admission'}</span>
          </button>
        </div>
      </div>

      {/* Attached Controls: Search Bar & Filters */}
      <div className="p-4 border-b border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by student name or email..."
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-white rounded-xl border border-slate-200 focus:outline-hidden focus:border-indigo-500 transition"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <label className="text-xs font-medium text-slate-500">Status:</label>
          <select
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(e.target.value)}
            className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500 cursor-pointer text-slate-700"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="PENDING_VERIFICATION">Pending Verification</option>
            <option value="SUSPENDED">Suspended</option>
          </select>
        </div>
      </div>
    </>
  );
};

export default StudentsHeader;
