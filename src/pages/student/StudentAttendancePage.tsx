import React, { useEffect, useState } from 'react';
import api from '../../services/api.js';
import {
  CalendarCheck,
  CheckCircle2,
  XCircle,
  Clock,
  AlertCircle,
  Calendar,
  Loader2,
  Sparkles,
} from 'lucide-react';

export const StudentAttendancePage: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [marking, setMarking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const fetchAttendance = async () => {
    try {
      setLoading(true);
      const res = await api.get('/student/attendance');
      setData(res.data?.data || null);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load attendance records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, []);

  const handleMarkAttendance = async () => {
    try {
      setMarking(true);
      setError(null);
      setSuccessMsg(null);

      const res = await api.post('/student/attendance/mark', {
        remarks: 'Self check-in by student',
      });

      setSuccessMsg(res.data?.message || 'Your attendance has been marked successfully!');
      await fetchAttendance();
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to mark attendance.');
    } finally {
      setMarking(false);
    }
  };

  const summary = data?.summary || { totalClasses: 0, present: 0, absent: 0, late: 0, attendancePercentage: 100 };
  const history = data?.history || [];
  const today = data?.today || { isMarked: false, status: null };

  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Attendance Record & Check-in</h1>
        <p className="text-sm text-slate-500">
          Mark your daily roll-call / lecture attendance and track semester performance metrics.
        </p>
      </div>

      {loading && (
        <div className="flex items-center justify-center min-h-[300px]">
          <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-2xl text-red-700 text-sm flex items-center space-x-2">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-sm flex items-center space-x-2 animate-fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span className="font-semibold">{successMsg}</span>
        </div>
      )}

      {!loading && (
        <>
          {/* Today's Self Check-in Hero Card */}
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div
                className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${
                  today.isMarked
                    ? 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                    : 'bg-indigo-50 text-indigo-600 border border-indigo-100'
                }`}
              >
                {today.isMarked ? (
                  <CheckCircle2 className="w-7 h-7" />
                ) : (
                  <CalendarCheck className="w-7 h-7" />
                )}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-slate-900 text-base">
                    {today.isMarked ? "You're Marked Present for Today" : "Mark Today's Attendance"}
                  </h3>
                  <span
                    className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider border ${
                      today.isMarked
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-amber-50 text-amber-700 border-amber-200'
                    }`}
                  >
                    {today.isMarked ? 'Present' : 'Not Marked Yet'}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  <span>{todayFormatted}</span>
                  {today.isMarked ? (
                    <span className="text-emerald-600 font-medium ml-1">
                      • Self check-in verified & recorded in batch ledger.
                    </span>
                  ) : (
                    <span className="text-slate-400 ml-1">
                      • Click check-in to record your attendance for today's classes.
                    </span>
                  )}
                </p>
              </div>
            </div>

            {!today.isMarked ? (
              <button
                onClick={handleMarkAttendance}
                disabled={marking}
                className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-xs font-bold shadow-md shadow-indigo-600/30 transition disabled:opacity-50 cursor-pointer shrink-0"
              >
                {marking ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Recording Check-in...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Mark My Attendance Present</span>
                  </>
                )}
              </button>
            ) : (
              <div className="flex items-center gap-1.5 px-4 py-2 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-2xl text-xs font-bold shrink-0">
                <CheckCircle2 className="w-4 h-4" />
                <span>Attendance Verified</span>
              </div>
            )}
          </div>

          {/* Summary Metric Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs flex items-center space-x-4">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-lg shrink-0">
                %
              </div>
              <div>
                <div className="text-2xl font-black text-slate-900">{summary.attendancePercentage}%</div>
                <div className="text-xs font-medium text-slate-500">Overall Attendance</div>
              </div>
            </div>

            <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs flex items-center space-x-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <div className="text-2xl font-black text-slate-900">{summary.present}</div>
                <div className="text-xs font-medium text-slate-500">Present Days</div>
              </div>
            </div>

            <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs flex items-center space-x-4">
              <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                <XCircle className="w-6 h-6" />
              </div>
              <div>
                <div className="text-2xl font-black text-slate-900">{summary.absent}</div>
                <div className="text-xs font-medium text-slate-500">Absences</div>
              </div>
            </div>

            <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs flex items-center space-x-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <div className="text-2xl font-black text-slate-900">{summary.late}</div>
                <div className="text-xs font-medium text-slate-500">Late Arrivals</div>
              </div>
            </div>
          </div>

          {/* History Table */}
          <div className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-xs">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-extrabold text-slate-900 text-base">Session-by-Session History</h3>
              <span className="text-xs text-slate-500 font-medium">Total: {history.length} Entries</span>
            </div>

            {history.length === 0 ? (
              <div className="p-12 text-center text-xs text-slate-400">
                No attendance logs recorded yet. Mark your attendance above to get started!
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-100">
                    <tr>
                      <th className="py-3 px-6">Date</th>
                      <th className="py-3 px-6">Batch</th>
                      <th className="py-3 px-6">Status</th>
                      <th className="py-3 px-6">Remarks / Check-in Info</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                    {history.map((rec: any, idx: number) => {
                      const isPresent = rec.status === 'PRESENT';
                      const isLate = rec.status === 'LATE';
                      return (
                        <tr key={idx} className="hover:bg-slate-50/70 transition">
                          <td className="py-4 px-6 font-semibold text-slate-900">
                            {new Date(rec.date).toLocaleDateString()}
                          </td>
                          <td className="py-4 px-6">{rec.batch?.name || 'Class Batch'}</td>
                          <td className="py-4 px-6">
                            <span
                              className={`inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                                isPresent
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : isLate
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-rose-100 text-rose-800'
                              }`}
                            >
                              {isPresent ? (
                                <CheckCircle2 className="w-3 h-3" />
                              ) : isLate ? (
                                <Clock className="w-3 h-3" />
                              ) : (
                                <XCircle className="w-3 h-3" />
                              )}
                              <span>{rec.status}</span>
                            </span>
                          </td>
                          <td className="py-4 px-6 text-slate-500">{rec.remarks || '—'}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};
