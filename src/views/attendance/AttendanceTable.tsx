import React from 'react';
import {
  ClipboardCheck,
  UserPlus,
  CheckCircle2,
  XCircle,
  Clock,
  ShieldCheck,
  History,
  BookOpen,
} from 'lucide-react';

export interface StudentAttendanceRecord {
  studentId: string;
  name: string;
  email: string;
  studentIdCode?: string;
  rollNumber?: string;
  subject?: string;
  status: 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED';
  remarks?: string;
  checkInTime?: string;
}

export interface AttendanceTableProps {
  records: StudentAttendanceRecord[];
  loading: boolean;
  attendanceType?: 'STUDENT' | 'STAFF';
  onStatusChange: (studentId: string, status: 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED') => void;
  onRemarksChange?: (studentId: string, remarks: string) => void;
  onOpenEnrollModal?: () => void;
  onViewHistory?: (record: StudentAttendanceRecord) => void;
}

export const AttendanceTable: React.FC<AttendanceTableProps> = ({
  records,
  loading,
  attendanceType = 'STUDENT',
  onStatusChange,
  onOpenEnrollModal,
  onViewHistory,
}) => {
  const isStaff = attendanceType === 'STAFF';

  return (
    <div>
      {loading ? (
        <div className="p-12 text-center text-slate-400 text-sm flex items-center justify-center gap-2">
          <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          <span>Loading {isStaff ? 'staff register' : 'attendance ledger'}...</span>
        </div>
      ) : records.length === 0 ? (
        <div className="py-12 flex flex-col items-center justify-center text-center p-4">
          <ClipboardCheck className="w-12 h-12 text-slate-300 mb-3" />
          <p className="text-base font-semibold text-slate-700">
            {isStaff ? 'No staff or faculty members found' : 'No students enrolled in this batch'}
          </p>
          <p className="text-xs text-slate-400 mt-1 max-w-sm">
            {isStaff
              ? 'Add teachers and staff in the Faculty management section to track their attendance.'
              : 'Enroll students into this batch to monitor their attendance check-ins.'}
          </p>
          {!isStaff && onOpenEnrollModal && (
            <button
              type="button"
              onClick={onOpenEnrollModal}
              className="mt-4 flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-sm shadow-indigo-600/30 transition cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>Enroll Students to this Batch</span>
            </button>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/75 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                <th className="py-3 px-4">{isStaff ? 'Staff & ID' : 'Student & ID'}</th>
                <th className="py-3 px-4">Attendance Status</th>
                <th className="py-3 px-4">{isStaff ? 'Subject / Department' : 'Source / Remarks'}</th>
                <th className="py-3 px-4 text-right">Actions & Override</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {records.map((rec) => {
                const initials =
                  rec.name
                    .split(' ')
                    .map((n) => n[0])
                    .filter(Boolean)
                    .slice(0, 2)
                    .join('')
                    .toUpperCase() || (isStaff ? 'T' : 'S');

                const isPresent = rec.status === 'PRESENT';
                const isLate = rec.status === 'LATE';
                const isExcused = rec.status === 'EXCUSED';
                const isAbsent = rec.status === 'ABSENT';

                return (
                  <tr key={rec.studentId} className="hover:bg-slate-50/60 transition">
                    {/* User Info with ID Badge */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-9 h-9 rounded-2xl flex items-center justify-center font-bold text-xs uppercase shrink-0 border ${
                            isPresent
                              ? isStaff
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-slate-100 text-slate-600 border-slate-200'
                          }`}
                        >
                          {initials}
                        </div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="font-semibold text-slate-900">{rec.name}</p>
                            {rec.studentIdCode && (
                              <span
                                className={`font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-md border ${
                                  isStaff
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                    : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                                }`}
                              >
                                {rec.studentIdCode}
                              </span>
                            )}
                            {rec.rollNumber && !isStaff && (
                              <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200">
                                Roll: {rec.rollNumber}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-400 font-mono mt-0.5">{rec.email}</p>
                        </div>
                      </div>
                    </td>

                    {/* Live Status Badge */}
                    <td className="py-3.5 px-4">
                      {isPresent && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-2xs">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Present</span>
                        </span>
                      )}
                      {isAbsent && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200/80 shadow-2xs">
                          <XCircle className="w-3.5 h-3.5 text-rose-500" />
                          <span>{isStaff ? 'Absent' : 'Not Checked In (Absent)'}</span>
                        </span>
                      )}
                      {isLate && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200 shadow-2xs">
                          <Clock className="w-3.5 h-3.5 text-amber-600" />
                          <span>Late Check-in</span>
                        </span>
                      )}
                      {isExcused && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 shadow-2xs">
                          <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
                          <span>{isStaff ? 'On Leave / Excused' : 'Excused'}</span>
                        </span>
                      )}
                    </td>

                    {/* Column 3: Subject / Department for Staff OR Remarks for Student */}
                    <td className="py-3.5 px-4">
                      {isStaff ? (
                        <div className="flex items-center gap-1.5">
                          <BookOpen className="w-3.5 h-3.5 text-slate-400" />
                          <span className="text-xs font-medium text-slate-700">
                            {rec.subject || 'Faculty Member'}
                          </span>
                        </div>
                      ) : rec.remarks ? (
                        <span
                          className={`text-xs px-2.5 py-1 rounded-lg border ${
                            rec.remarks.toLowerCase().includes('self')
                              ? 'bg-blue-50/70 text-blue-700 border-blue-200'
                              : 'bg-slate-50 text-slate-600 border-slate-200'
                          }`}
                        >
                          {rec.remarks}
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400 italic">
                          {isPresent ? 'Marked Present' : 'Pending student check-in'}
                        </span>
                      )}
                    </td>

                    {/* Actions: View History & Teacher Override */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {onViewHistory && (
                          <button
                            type="button"
                            onClick={() => onViewHistory(rec)}
                            title="View attendance history report"
                            className="flex items-center gap-1 px-2.5 py-1 bg-white hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 border border-slate-200 hover:border-indigo-200 rounded-xl text-xs font-semibold shadow-2xs transition cursor-pointer"
                          >
                            <History className="w-3.5 h-3.5 text-indigo-600" />
                            <span className="hidden sm:inline">History</span>
                          </button>
                        )}

                        <select
                          value={rec.status}
                          onChange={(e) =>
                            onStatusChange(
                              rec.studentId,
                              e.target.value as 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED'
                            )
                          }
                          className="text-xs bg-white border border-slate-200 rounded-xl px-2.5 py-1 text-slate-700 hover:border-slate-300 focus:outline-hidden focus:border-indigo-500 transition cursor-pointer"
                          title="Manual attendance override"
                        >
                          <option value="PRESENT">Override: Present</option>
                          <option value="ABSENT">Override: Absent</option>
                          <option value="LATE">Override: Late</option>
                          <option value="EXCUSED">{isStaff ? 'Override: On Leave' : 'Override: Excused'}</option>
                        </select>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AttendanceTable;
