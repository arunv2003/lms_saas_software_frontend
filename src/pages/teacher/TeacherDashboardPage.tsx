import React, { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import api from '../../services/api.js';
import {
  BookOpen,
  Users,
  Video,
  FileCheck,
  HelpCircle,
  Clock,
  ArrowRight,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';

export const TeacherDashboardPage: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        const res = await api.get('/teacher/dashboard');
        setData(res.data?.data || null);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to fetch instructor dashboard.');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm flex items-center space-x-2">
        <AlertCircle className="w-5 h-5 shrink-0" />
        <span>{error}</span>
      </div>
    );
  }

  const kpis = data?.kpis || {};
  const courses = data?.assignedCourses || [];
  const submissions = data?.recentSubmissions || [];
  const todayClasses = data?.todayLiveClasses || [];

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Instructor Overview</h1>
        <p className="text-sm text-slate-500">
          Manage your assigned classes, track student assignments, and conduct live interactive sessions.
        </p>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs flex items-center space-x-3">
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900">{kpis.assignedCoursesCount || 0}</div>
            <div className="text-[11px] font-medium text-slate-500">My Courses</div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs flex items-center space-x-3">
          <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900">{kpis.batchCount || 0}</div>
            <div className="text-[11px] font-medium text-slate-500">Active Batches</div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs flex items-center space-x-3">
          <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <FileCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900">{kpis.pendingGradingCount || 0}</div>
            <div className="text-[11px] font-medium text-slate-500">Pending Grading</div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs flex items-center space-x-3">
          <div className="w-11 h-11 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
            <Video className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900">{kpis.upcomingLiveCount || 0}</div>
            <div className="text-[11px] font-medium text-slate-500">Upcoming Live</div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs flex items-center space-x-3 col-span-2 lg:col-span-1">
          <div className="w-11 h-11 rounded-2xl bg-violet-50 text-violet-600 flex items-center justify-center shrink-0">
            <HelpCircle className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900">{kpis.openDoubtsCount || 0}</div>
            <div className="text-[11px] font-medium text-slate-500">Open Doubts</div>
          </div>
        </div>
      </div>

      {/* 2-Column Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Submissions to Grade & Assigned Courses (2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Recent Submissions */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-extrabold text-base text-slate-900 flex items-center space-x-2">
                <FileCheck className="w-5 h-5 text-emerald-600" />
                <span>Pending Homework Submissions</span>
              </h3>
              <NavLink to="/teacher/assignments" className="text-xs font-semibold text-emerald-600 hover:text-emerald-700">
                Evaluate All
              </NavLink>
            </div>

            {submissions.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-400">
                🎉 No submissions waiting for evaluation!
              </div>
            ) : (
              <div className="divide-y divide-slate-100 text-xs">
                {submissions.map((sub: any) => (
                  <div key={sub._id} className="py-3.5 flex items-center justify-between">
                    <div className="space-y-0.5">
                      <span className="font-bold text-slate-900 block text-sm">
                        {sub.studentId?.firstName} {sub.studentId?.lastName}
                      </span>
                      <span className="text-slate-500">
                        {sub.assignmentId?.title || 'Assignment'} • Max Score: {sub.assignmentId?.maxScore}
                      </span>
                    </div>
                    <NavLink
                      to="/teacher/assignments"
                      className="px-3.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold rounded-lg transition"
                    >
                      Grade Now
                    </NavLink>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Assigned Courses */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-extrabold text-base text-slate-900 flex items-center space-x-2">
                <BookOpen className="w-5 h-5 text-emerald-600" />
                <span>My Courses & Curricula</span>
              </h3>
              <NavLink to="/teacher/courses" className="text-xs font-semibold text-emerald-600 hover:text-emerald-700">
                Manage All
              </NavLink>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {courses.map((c: any) => (
                <div key={c._id} className="p-4 bg-slate-50/60 rounded-2xl border border-slate-100 flex flex-col justify-between space-y-3">
                  <div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-white text-slate-700 border border-slate-200">
                      {c.level || 'Course'}
                    </span>
                    <h4 className="font-bold text-sm text-slate-900 mt-2 line-clamp-1">{c.title}</h4>
                  </div>
                  <NavLink
                    to={`/teacher/courses`}
                    className="inline-flex items-center space-x-1 text-xs font-bold text-emerald-700 hover:text-emerald-800"
                  >
                    <span>Edit Curriculum</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </NavLink>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Today's Live Sessions */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-extrabold text-base text-slate-900 flex items-center space-x-2">
                <Video className="w-5 h-5 text-rose-500" />
                <span>Today's Live Sessions</span>
              </h3>
              <NavLink to="/teacher/live-classes" className="text-xs font-semibold text-emerald-600">
                Schedule
              </NavLink>
            </div>

            {todayClasses.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-400">
                No live classes scheduled for today.
              </div>
            ) : (
              <div className="space-y-3">
                {todayClasses.map((cls: any) => (
                  <div key={cls._id} className="p-4 rounded-2xl border border-slate-100 bg-slate-50/60 space-y-2">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-700">
                      LIVE CLASS
                    </span>
                    <div className="font-bold text-xs text-slate-900">{cls.title}</div>
                    <div className="text-[11px] text-slate-500">
                      {new Date(cls.scheduledStartTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                    <a
                      href={cls.meetingLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center space-x-1.5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition"
                    >
                      <span>Start Class Meeting</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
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
