import React, { useEffect, useState } from 'react';
import {
  X,
  Calendar,
  CheckCircle2,
  XCircle,
  Clock,
  ShieldCheck,
  RotateCcw,
  User,
  GraduationCap,
  Percent,
} from 'lucide-react';
import { api } from '../../services/api.js';

export interface StudentAttendanceReportDialogProps {
  isOpen: boolean;
  onClose: () => void;
  student: {
    studentId: string; // User ID
    name: string;
    email: string;
    studentIdCode?: string;
    rollNumber?: string;
  } | null;
  courseId?: string;
  batchId?: string;
  session?: string;
  defaultFromDate?: string;
  defaultToDate?: string;
}

export const StudentAttendanceReportDialog: React.FC<StudentAttendanceReportDialogProps> = ({
  isOpen,
  onClose,
  student,
  courseId,
  batchId,
  session,
  defaultFromDate,
  defaultToDate,
}) => {
  const [fromDate, setFromDate] = useState<string>(
    defaultFromDate ||
      new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );
  const [toDate, setToDate] = useState<string>(
    defaultToDate || new Date().toISOString().split('T')[0]
  );
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState<any>(null);

  useEffect(() => {
    if (isOpen && student) {
      loadReport();
    }
  }, [isOpen, student]);

  const loadReport = async () => {
    if (!student) return;
    try {
      setLoading(true);
      const res = await api.get('/institute/attendance/student-report', {
        params: {
          studentUserId: student.studentId,
          fromDate,
          toDate,
          ...(courseId && { courseId }),
          ...(batchId && { batchId }),
          ...(session && { session }),
        },
      });
      setReportData(res.data?.data?.report || null);
    } catch (err) {
      console.error('Error fetching student attendance report:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !student) return null;

  const stats = reportData?.stats || {
    totalDays: 0,
    presentDays: 0,
    absentDays: 0,
    lateDays: 0,
    excusedDays: 0,
    percentage: 0,
  };

  const history = reportData?.history || [];
  const studentDetails = reportData?.student || {};
  const isEligible = stats.percentage >= 75;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200/80 w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-sm uppercase shrink-0">
              <User className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base sm:text-lg font-bold text-slate-900 font-heading">
                  {student.name}
                </h3>
                {(student.studentIdCode || studentDetails.studentId) && (
                  <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-800 border border-indigo-200">
                    ID: {student.studentIdCode || studentDetails.studentId}
                  </span>
                )}
                {student.rollNumber && (
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200">
                    Roll: {student.rollNumber}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 font-mono mt-0.5">{student.email}</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Date Filter Bar */}
        <div className="px-5 py-3 border-b border-slate-200/80 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-slate-600">From:</label>
              <div className="relative">
                <input
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className="pl-7 pr-2.5 py-1 text-xs bg-white border border-slate-200 rounded-xl font-medium text-slate-700 focus:outline-hidden focus:border-indigo-500 cursor-pointer"
                />
                <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-2 top-2 pointer-events-none" />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-slate-600">To:</label>
              <div className="relative">
                <input
                  type="date"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className="pl-7 pr-2.5 py-1 text-xs bg-white border border-slate-200 rounded-xl font-medium text-slate-700 focus:outline-hidden focus:border-indigo-500 cursor-pointer"
                />
                <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-2 top-2 pointer-events-none" />
              </div>
            </div>

            <button
              onClick={loadReport}
              disabled={loading}
              className="flex items-center gap-1.5 px-3 py-1 bg-white border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-50 transition shadow-2xs cursor-pointer"
            >
              <RotateCcw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Filter</span>
            </button>
          </div>

          <span
            className={`text-xs px-2.5 py-1 rounded-full font-bold border ${
              isEligible
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-rose-50 text-rose-700 border-rose-200'
            }`}
          >
            {isEligible ? '75% Eligibility Satisfied' : 'Low Attendance Warning (<75%)'}
          </span>
        </div>

        {/* Content Body */}
        <div className="p-5 overflow-y-auto space-y-5">
          {/* Key Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {/* Attendance % */}
            <div className="p-3.5 rounded-2xl border border-slate-200/80 bg-white shadow-2xs flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                  Attendance Rate
                </span>
                <span
                  className={`text-2xl font-black ${
                    isEligible ? 'text-emerald-600' : 'text-rose-600'
                  }`}
                >
                  {stats.percentage}%
                </span>
              </div>
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  isEligible ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
                }`}
              >
                <Percent className="w-5 h-5" />
              </div>
            </div>

            {/* Total Classes */}
            <div className="p-3.5 rounded-2xl border border-slate-200/80 bg-white shadow-2xs flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                  Total Classes
                </span>
                <span className="text-2xl font-black text-slate-800">{stats.totalDays}</span>
              </div>
              <div className="w-9 h-9 rounded-xl bg-slate-50 text-slate-600 flex items-center justify-center shrink-0 border border-slate-100">
                <GraduationCap className="w-5 h-5" />
              </div>
            </div>

            {/* Present Days */}
            <div className="p-3.5 rounded-2xl border border-slate-200/80 bg-white shadow-2xs flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                  Present
                </span>
                <span className="text-2xl font-black text-emerald-600">{stats.presentDays}</span>
              </div>
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-100">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            </div>

            {/* Absent Days */}
            <div className="p-3.5 rounded-2xl border border-slate-200/80 bg-white shadow-2xs flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                  Absent
                </span>
                <span className="text-2xl font-black text-rose-600">{stats.absentDays}</span>
              </div>
              <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0 border border-rose-100">
                <XCircle className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* Chronological Attendance Records Table */}
          <div className="rounded-2xl border border-slate-200/80 overflow-hidden shadow-2xs">
            <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700">Detailed Attendance History</span>
              <span className="text-[11px] text-slate-400">
                Showing {history.length} record(s)
              </span>
            </div>

            {loading ? (
              <div className="p-8 text-center text-slate-400 text-xs flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                <span>Fetching history...</span>
              </div>
            ) : history.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs">
                No attendance recorded for this student in the selected date range.
              </div>
            ) : (
              <div className="overflow-x-auto max-h-72">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="bg-slate-50/75 sticky top-0 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                    <tr>
                      <th className="py-2.5 px-4">Date</th>
                      <th className="py-2.5 px-4">Class / Batch</th>
                      <th className="py-2.5 px-4">Status</th>
                      <th className="py-2.5 px-4">Remarks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {history.map((h: any, idx: number) => {
                      const isPres = h.status === 'PRESENT';
                      const isAbs = h.status === 'ABSENT';
                      const isLat = h.status === 'LATE';
                      const isExc = h.status === 'EXCUSED';

                      return (
                        <tr key={idx} className="hover:bg-slate-50/50 transition">
                          <td className="py-2.5 px-4 font-mono font-medium text-slate-800">
                            {h.date}
                          </td>
                          <td className="py-2.5 px-4 text-slate-700">
                            <span className="font-semibold">{h.batchName}</span>
                            {h.batchCode && (
                              <span className="ml-1.5 text-[10px] text-slate-400 font-mono">
                                ({h.batchCode})
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 px-4">
                            {isPres && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Present
                              </span>
                            )}
                            {isAbs && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                                <XCircle className="w-3 h-3 text-rose-600" /> Absent
                              </span>
                            )}
                            {isLat && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                                <Clock className="w-3 h-3 text-amber-600" /> Late
                              </span>
                            )}
                            {isExc && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                                <ShieldCheck className="w-3 h-3 text-indigo-600" /> Excused
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 px-4 text-slate-500">
                            {h.remarks || (isPres ? 'Self check-in' : '—')}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 flex items-center justify-end bg-slate-50/50">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl text-xs font-semibold transition cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default StudentAttendanceReportDialog;

