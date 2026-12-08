import React, { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import api from '../../services/api.js';
import {
  BookOpen,
  CheckCircle2,
  Award,
  Video,
  Clock,
  ArrowRight,
  TrendingUp,
  AlertCircle,
  FileText,
  Calendar,
  Sparkles,
  ExternalLink,
  CalendarCheck,
  Loader2,
} from 'lucide-react';

export const StudentDashboardPage: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [continueData, setContinueData] = useState<any>(null);
  const [attendanceData, setAttendanceData] = useState<any>(null);
  const [attMarking, setAttMarking] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const [dashRes, contRes, attRes] = await Promise.all([
        api.get('/student/dashboard'),
        api.get('/student/continue-learning'),
        api.get('/student/attendance').catch(() => ({ data: { data: null } })),
      ]);
      setData(dashRes.data?.data || null);
      setContinueData(contRes.data?.data || null);
      setAttendanceData(attRes.data?.data || null);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load student dashboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleQuickMarkAttendance = async () => {
    try {
      setAttMarking(true);
      await api.post('/student/attendance/mark', {
        remarks: 'Quick check-in from dashboard',
      });
      const attRes = await api.get('/student/attendance').catch(() => ({ data: { data: null } }));
      setAttendanceData(attRes.data?.data || null);
    } catch (err) {
      console.error('Failed to mark quick attendance:', err);
    } finally {
      setAttMarking(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[500px]">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm text-slate-500 font-medium">Loading your student dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-2xl text-red-700 flex items-center space-x-3">
        <AlertCircle className="w-5 h-5 shrink-0" />
        <span className="text-sm font-medium">{error}</span>
      </div>
    );
  }

  const kpis = data?.kpis || {};
  const enrollments = data?.enrollments || [];
  const upcomingLive = data?.upcomingLiveClasses || [];
  const pendingAssignments = data?.pendingAssignments || [];
  const announcements = data?.recentAnnouncements || [];

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Hero Continue Learning Banner */}
      {continueData?.course ? (
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 text-white p-6 sm:p-8 shadow-xl">
          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/30 text-indigo-200 text-xs font-semibold backdrop-blur-xs border border-indigo-400/20">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Jump Right Back In</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                {continueData.course?.title}
              </h1>
              <p className="text-indigo-200 text-sm">
                Next up:{' '}
                <span className="font-semibold text-white">
                  {continueData.lesson?.title || 'Next Lesson'}
                </span>
              </p>
            </div>
            <NavLink
              to={`/student/courses/${continueData.course?._id}/learn`}
              className="inline-flex items-center space-x-2 px-6 py-3.5 bg-white text-indigo-950 rounded-2xl font-bold text-sm hover:bg-indigo-50 transition shadow-lg shrink-0 transform hover:-translate-y-0.5"
            >
              <span>Resume Learning</span>
              <ArrowRight className="w-4 h-4" />
            </NavLink>
          </div>
          {/* Subtle decorative circles */}
          <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />
        </div>
      ) : (
        <div className="rounded-3xl bg-gradient-to-r from-slate-900 to-indigo-950 text-white p-6 sm:p-8 shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold">Welcome to your Learning Space</h1>
            <p className="text-slate-300 text-sm">
              Explore your courses, attend interactive live sessions, and earn recognized certificates.
            </p>
          </div>
          <NavLink
            to="/student/courses"
            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold text-sm transition shadow-md shrink-0"
          >
            Explore Courses
          </NavLink>
        </div>
      )}

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-slate-900">{kpis.enrolledCoursesCount || 0}</div>
            <div className="text-xs font-medium text-slate-500">Enrolled Courses</div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center shrink-0">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-slate-900">{kpis.averageProgress || 0}%</div>
            <div className="text-xs font-medium text-slate-500">Average Progress</div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-slate-900">{kpis.completedLessonsCount || 0}</div>
            <div className="text-xs font-medium text-slate-500">Lessons Completed</div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-slate-900">{kpis.certificatesEarned || 0}</div>
            <div className="text-xs font-medium text-slate-500">Certificates Earned</div>
          </div>
        </div>
      </div>

      {/* Main 2-Column Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: My Active Courses (2 Cols) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
              <BookOpen className="w-5 h-5 text-indigo-600" />
              <span>In-Progress Courses</span>
            </h2>
            <NavLink
              to="/student/courses"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center space-x-1"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </NavLink>
          </div>

          {enrollments.length === 0 ? (
            <div className="bg-white p-8 rounded-2xl border border-slate-200/80 text-center space-y-3">
              <BookOpen className="w-10 h-10 text-slate-300 mx-auto" />
              <p className="text-sm font-semibold text-slate-700">No active course enrollments yet</p>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Reach out to your institute administrator to enroll in new academic batches and courses.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {enrollments.map((enr: any) => {
                const c = enr.courseId;
                if (!c) return null;
                const progress = enr.completionPercentage || 0;
                return (
                  <div
                    key={enr._id}
                    className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:shadow-md transition flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700">
                          {c.level || 'Course'}
                        </span>
                        <span className="text-xs font-bold text-indigo-600">{progress}%</span>
                      </div>
                      <h3 className="font-bold text-slate-900 text-base line-clamp-1">{c.title}</h3>
                      {/* Progress Bar */}
                      <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                        <div
                          className="bg-indigo-600 h-full rounded-full transition-all duration-500"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>

                    <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-xs text-slate-500">
                        {progress >= 100 ? 'Completed' : 'In Progress'}
                      </span>
                      <NavLink
                        to={`/student/courses/${c._id}/learn`}
                        className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-xs font-semibold transition"
                      >
                        <span>Continue</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </NavLink>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Pending Assignments Section */}
          <div className="space-y-4 pt-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
                <FileText className="w-5 h-5 text-indigo-600" />
                <span>Pending Homework & Assignments</span>
              </h2>
              <NavLink
                to="/student/assignments"
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center space-x-1"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </NavLink>
            </div>

            {pendingAssignments.length === 0 ? (
              <div className="bg-white p-6 rounded-2xl border border-slate-200/80 text-center text-xs text-slate-500">
                🎉 All caught up! No pending assignments due.
              </div>
            ) : (
              <div className="space-y-2.5">
                {pendingAssignments.map((ass: any) => (
                  <div
                    key={ass._id}
                    className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs flex items-center justify-between"
                  >
                    <div className="space-y-1">
                      <div className="font-semibold text-sm text-slate-900">{ass.title}</div>
                      <div className="flex items-center space-x-3 text-xs text-slate-500">
                        <span>Course: {ass.courseId?.title || 'Assigned Course'}</span>
                        <span>•</span>
                        <span className="flex items-center space-x-1 text-amber-600 font-medium">
                          <Clock className="w-3 h-3" />
                          <span>Due: {new Date(ass.dueDate).toLocaleDateString()}</span>
                        </span>
                      </div>
                    </div>
                    <NavLink
                      to="/student/assignments"
                      className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition"
                    >
                      Submit
                    </NavLink>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Attendance, Live Classes & Announcements (1 Col) */}
        <div className="space-y-6">
          {/* Daily Attendance Check-in Widget */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-sm flex items-center space-x-2">
                <CalendarCheck className="w-4 h-4 text-indigo-600" />
                <span>Today's Attendance</span>
              </h3>
              <NavLink to="/student/attendance" className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800">
                View Ledger
              </NavLink>
            </div>

            {attendanceData?.today?.isMarked ? (
              <div className="p-3.5 bg-emerald-50 rounded-xl border border-emerald-100 flex items-center justify-between">
                <div className="flex items-center space-x-2.5">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-emerald-900">Marked Present</p>
                    <p className="text-[10px] text-emerald-700">Self check-in recorded for today</p>
                  </div>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-emerald-600 text-white rounded-lg">
                  Present
                </span>
              </div>
            ) : (
              <div className="p-3.5 bg-indigo-50/70 rounded-xl border border-indigo-100 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-indigo-950">Not Checked In</p>
                  <p className="text-[10px] text-slate-500">Record your attendance for today's classes</p>
                </div>
                <button
                  onClick={handleQuickMarkAttendance}
                  disabled={attMarking}
                  className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs transition disabled:opacity-50 cursor-pointer flex items-center space-x-1"
                >
                  {attMarking ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <span>Check In</span>
                  )}
                </button>
              </div>
            )}
          </div>

          {/* Upcoming Live Classes */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-sm flex items-center space-x-2">
                <Video className="w-4 h-4 text-rose-500" />
                <span>Live Interactive Classes</span>
              </h3>
              <NavLink to="/student/live-classes" className="text-[11px] font-semibold text-indigo-600">
                Schedule
              </NavLink>
            </div>

            {upcomingLive.length === 0 ? (
              <div className="p-4 bg-slate-50 rounded-xl text-center text-xs text-slate-500">
                No live classes scheduled for today.
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingLive.map((lc: any) => (
                  <div key={lc._id} className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/50 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-700">
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-600 animate-pulse" />
                        <span>LIVE SESSION</span>
                      </span>
                      <span className="text-[11px] text-slate-500 font-medium">
                        {new Date(lc.scheduledStartTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <div className="font-semibold text-xs text-slate-800">{lc.title}</div>
                    <div className="text-[11px] text-slate-500 truncate">
                      Instructor: {lc.instructorId?.firstName} {lc.instructorId?.lastName}
                    </div>
                    <a
                      href={lc.meetingLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center space-x-1.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold transition shadow-xs"
                    >
                      <span>Join Meeting</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Announcements Noticeboard */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900 text-sm flex items-center space-x-2">
              <Calendar className="w-4 h-4 text-indigo-600" />
              <span>Campus Announcements</span>
            </h3>

            {announcements.length === 0 ? (
              <div className="p-4 bg-slate-50 rounded-xl text-center text-xs text-slate-500">
                No recent broadcast announcements.
              </div>
            ) : (
              <div className="space-y-3 divide-y divide-slate-100">
                {announcements.map((note: any) => (
                  <div key={note._id} className="pt-2.5 first:pt-0 space-y-1">
                    <div className="text-xs font-bold text-slate-900">{note.title}</div>
                    <div className="text-xs text-slate-600 leading-relaxed">{note.message}</div>
                    <div className="text-[10px] text-slate-400">
                      {new Date(note.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
