import React from 'react';
import {
  Calendar,
  Search,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Users,
  GraduationCap,
  Briefcase,
} from 'lucide-react';
import { useAppSelector } from '../../store/index.js';

interface Batch {
  _id: string;
  name: string;
  code: string;
  courseId?: any;
  academicYear?: string;
}

interface CourseOption {
  _id: string;
  title: string;
}

export interface StudentOption {
  _id: string;
  name: string;
  studentIdCode?: string;
  rollNumber?: string;
}

export interface StaffOption {
  _id: string;
  name: string;
  staffIdCode?: string;
  subject?: string;
}

export interface AttendanceHeaderProps {
  attendanceType: 'STUDENT' | 'STAFF';
  onAttendanceTypeChange: (type: 'STUDENT' | 'STAFF') => void;
  courses: CourseOption[];
  selectedCourseId: string;
  onCourseChange: (courseId: string) => void;
  sessions: string[];
  selectedSession: string;
  onSessionChange: (session: string) => void;
  batches: Batch[];
  selectedBatchId: string;
  onBatchChange: (batchId: string) => void;
  selectedDate: string;
  onDateChange: (date: string) => void;
  totalCount: number;
  presentCount: number;
  absentCount: number;
  onRefresh: () => void;
  refreshing: boolean;
  search?: string;
  onSearchChange?: (val: string) => void;

  // Student dropdown selector
  studentsList?: StudentOption[];
  selectedStudentId?: string;
  onStudentSelectChange?: (id: string) => void;

  // Staff dropdown & subject filter
  staffList?: StaffOption[];
  selectedStaffId?: string;
  onStaffSelectChange?: (id: string) => void;
  subjectsList?: string[];
  selectedSubject?: string;
  onSubjectChange?: (sub: string) => void;
}

export const AttendanceHeader: React.FC<AttendanceHeaderProps> = ({
  attendanceType,
  onAttendanceTypeChange,
  courses,
  selectedCourseId,
  onCourseChange,
  sessions,
  selectedSession,
  onSessionChange,
  batches,
  selectedBatchId,
  onBatchChange,
  selectedDate,
  onDateChange,
  totalCount,
  presentCount,
  absentCount,
  onRefresh,
  refreshing,
  search = '',
  onSearchChange,
  studentsList = [],
  selectedStudentId = '',
  onStudentSelectChange,
  staffList = [],
  selectedStaffId = '',
  onStaffSelectChange,
  subjectsList = [],
  selectedSubject = '',
  onSubjectChange,
}) => {
  const tenant = useAppSelector((state) => state.auth.tenant);
  const isCollege =
    tenant?.academicClassification === 'COLLEGE' ||
    tenant?.instituteType === 'COLLEGE' ||
    tenant?.instituteType === 'UNIVERSITY';

  const isStudent = attendanceType === 'STUDENT';

  return (
    <>
      {/* 1. Header: Title, Live Stats Pills & Refresh */}
      <div className="p-5 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 font-heading">
              Attendance
            </h1>   
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {isStudent
              ? 'Monitor live student check-ins, filter by batch or course, and inspect student attendance.'
              : 'Track faculty and staff daily check-ins, record working days, and manage instructor attendance.'}
          </p>
        </div>

        {/* Top Right: Counter Pills + Live Refresh */}
        <div className="flex items-center gap-2.5 self-start md:self-auto shrink-0 flex-wrap">
          {/* Live Stats Pills */}
          <div className="flex items-center gap-1.5 bg-slate-50 p-1 rounded-xl border border-slate-200/80">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/80 shadow-2xs">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>Present: <strong>{presentCount}</strong></span>
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200/80 shadow-2xs">
              <XCircle className="w-3.5 h-3.5 text-rose-600" />
              <span>Pending / Absent: <strong>{absentCount}</strong></span>
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-slate-600 bg-white border border-slate-200">
              <Users className="w-3.5 h-3.5 text-slate-400" />
              <span>
                Total {isStudent ? 'Students' : 'Staff'}: <strong className="text-slate-800">{totalCount}</strong>
              </span>
            </span>
          </div>

          {/* Refresh Button */}
          <button
            onClick={onRefresh}
            disabled={refreshing}
            className="flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-50 shadow-2xs transition disabled:opacity-50 cursor-pointer"
            title="Refresh latest attendance check-ins"
          >
            <RotateCcw className={`w-3.5 h-3.5 text-slate-500 ${refreshing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">{refreshing ? 'Updating...' : 'Live Refresh'}</span>
          </button>
        </div>
      </div>

      {/* 2. Structured Controls Toolbar (Organized, clean, and balanced) */}
      <div className="border-b border-slate-200 divide-y divide-slate-100">
        {/* Row 1: Tracking Switch (Students | Staff) + Academic Filters (Course, Session, Batch, Date) */}
        <div className="p-3.5 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3">
          {/* Left: Students vs Staff Toggle */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 hidden sm:inline">Tracking:</span>
            <div className="flex items-center p-1 bg-slate-200/80 rounded-xl shrink-0">
              <button
                type="button"
                onClick={() => onAttendanceTypeChange('STUDENT')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                  isStudent
                    ? 'bg-white text-indigo-700 shadow-2xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <GraduationCap className="w-3.5 h-3.5" />
                <span>Students</span>
              </button>
              <button
                type="button"
                onClick={() => onAttendanceTypeChange('STAFF')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                  !isStudent
                    ? 'bg-white text-indigo-700 shadow-2xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Briefcase className="w-3.5 h-3.5" />
                <span>Staff</span>
              </button>
            </div>
          </div>

          {/* Right: Academic Context Filters */}
          <div className="flex flex-wrap items-center gap-3">
            {isStudent ? (
              <>
                {/* Course Filter */}
                <div className="flex items-center gap-1.5">
                  <label className="text-xs font-medium text-slate-500 whitespace-nowrap">Course:</label>
                  <select
                    value={selectedCourseId}
                    onChange={(e) => onCourseChange(e.target.value)}
                    className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:outline-hidden focus:border-indigo-500 cursor-pointer text-slate-700 min-w-[120px] max-w-[160px] truncate"
                  >
                    <option value="">All Courses</option>
                    {courses.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Session Filter */}
                <div className="flex items-center gap-1.5">
                  <label className="text-xs font-medium text-slate-500 whitespace-nowrap">Session:</label>
                  <select
                    value={selectedSession}
                    onChange={(e) => onSessionChange(e.target.value)}
                    className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:outline-hidden focus:border-indigo-500 cursor-pointer text-slate-700 min-w-[105px]"
                  >
                    <option value="">All Sessions</option>
                    {sessions.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Batch Selector */}
                <div className="flex items-center gap-1.5">
                  <label className="text-xs font-medium text-slate-500 whitespace-nowrap">Batch:</label>
                  {batches.length === 0 ? (
                    <span className="text-xs text-amber-700 bg-amber-50 px-2 py-1 rounded-xl border border-amber-200">
                      No Batches
                    </span>
                  ) : (
                    <select
                      value={selectedBatchId}
                      onChange={(e) => onBatchChange(e.target.value)}
                      className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:outline-hidden focus:border-indigo-500 cursor-pointer text-slate-700 min-w-[130px] max-w-[180px] truncate"
                    >
                      {batches.map((b) => (
                        <option key={b._id} value={b._id}>
                          {b.name} ({b.code})
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </>
            ) : (
              <>
                {/* Subject / Dept Filter for Staff */}
                {subjectsList.length > 0 && (
                  <div className="flex items-center gap-1.5">
                    <label className="text-xs font-medium text-slate-500 whitespace-nowrap">Subject / Dept:</label>
                    <select
                      value={selectedSubject}
                      onChange={(e) => onSubjectChange && onSubjectChange(e.target.value)}
                      className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:outline-hidden focus:border-indigo-500 cursor-pointer text-slate-700 min-w-[120px]"
                    >
                      <option value="">All Subjects</option>
                      {subjectsList.map((sub) => (
                        <option key={sub} value={sub}>
                          {sub}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </>
            )}

            {/* Date Picker */}
            <div className="flex items-center gap-1.5">
              <label className="text-xs font-medium text-slate-500 whitespace-nowrap">Date:</label>
              <div className="relative">
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => onDateChange(e.target.value)}
                  className="pl-7 pr-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:outline-hidden focus:border-indigo-500 cursor-pointer text-slate-700"
                />
                <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-2 top-2 pointer-events-none" />
              </div>
            </div>
          </div>
        </div>

        {/* Row 2: Search Input + Specific Student/Staff Dropdown */}
        <div className="p-3 bg-white flex flex-col sm:flex-row items-center justify-between gap-3">
          {/* Left: Search Box */}
          <div className="relative w-full sm:flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange && onSearchChange(e.target.value)}
              placeholder={
                isStudent
                  ? 'Search by Student ID (e.g. STU-0001), student name...'
                  : 'Search by Staff ID (e.g. EMP-0001), faculty name...'
              }
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50/60 rounded-xl border border-slate-200 focus:bg-white focus:outline-hidden focus:border-indigo-500 transition text-slate-700"
            />
          </div>

          {/* Right: Dropdown with all Students or all Staff */}
          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            {isStudent ? (
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <label className="text-xs font-medium text-slate-500 whitespace-nowrap">
                  Filter Student:
                </label>
                <select
                  value={selectedStudentId}
                  onChange={(e) => onStudentSelectChange && onStudentSelectChange(e.target.value)}
                  className="w-full sm:w-auto px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:outline-hidden focus:border-indigo-500 cursor-pointer text-slate-700 min-w-[200px] max-w-[280px] truncate"
                >
                  <option value="">All Enrolled Students ({studentsList.length})</option>
                  {studentsList.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.name} {s.studentIdCode ? `— ID: ${s.studentIdCode}` : ''}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <label className="text-xs font-medium text-slate-500 whitespace-nowrap">
                  Filter Staff:
                </label>
                <select
                  value={selectedStaffId}
                  onChange={(e) => onStaffSelectChange && onStaffSelectChange(e.target.value)}
                  className="w-full sm:w-auto px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:outline-hidden focus:border-indigo-500 cursor-pointer text-slate-700 min-w-[200px] max-w-[280px] truncate"
                >
                  <option value="">All Faculty & Staff ({staffList.length})</option>
                  {staffList.map((st) => (
                    <option key={st._id} value={st._id}>
                      {st.name} {st.staffIdCode ? `— ID: ${st.staffIdCode}` : ''}{' '}
                      {st.subject ? `(${st.subject})` : ''}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default AttendanceHeader;
