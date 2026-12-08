import React, { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Users,
  GraduationCap,
  BookOpen,
  CalendarDays,
  CreditCard,
  ClipboardCheck,
  UserPlus,
  FileCheck2,
  ArrowRight,
  Building2,
  Layers,
  Sparkles,
} from 'lucide-react';
import { api } from '../../services/api.js';
import { useAppSelector } from '../../store/index.js';

interface DashboardData {
  kpis: {
    students: number;
    teachers: number;
    parents: number;
    courses: number;
    batches: number;
    totalFeesCollected: number;
    latestAttendanceRate: number;
  };
  recentEnrollments: Array<{
    _id: string;
    studentId: { firstName: string; lastName: string; email: string; avatarUrl?: string };
    courseId?: { title: string };
    batchId?: { name: string };
    enrolledAt: string;
  }>;
  upcomingExams: Array<{
    _id: string;
    title: string;
    courseId?: { title: string };
    batchId?: { name: string };
    startDateTime: string;
    durationMinutes: number;
  }>;
}

export const InstituteDashboardPage: React.FC = () => {
  const tenant = useAppSelector((state) => state.auth.tenant);
  const isCollege =
    tenant?.academicClassification === 'COLLEGE' ||
    tenant?.instituteType === 'COLLEGE' ||
    tenant?.instituteType === 'UNIVERSITY';

  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    if (!localStorage.getItem('accessToken')) return;
    try {
      setLoading(true);
      setError(null);
      const res = await api.get('/institute/dashboard');
      setData(res.data.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load dashboard statistics.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-5 sm:space-y-6 animate-pulse">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-24 bg-white rounded-xl border border-slate-200/80 p-4" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="h-72 bg-white rounded-xl border border-slate-200/80 p-5" />
          <div className="h-72 bg-white rounded-xl border border-slate-200/80 p-5" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-2xl text-red-700 flex flex-col items-center justify-center gap-3">
        <p className="font-medium">{error || 'An unexpected error occurred.'}</p>
        <button
          onClick={fetchDashboard}
          className="px-4 py-2 bg-red-600 text-white rounded-xl text-sm font-semibold hover:bg-red-700 transition cursor-pointer"
        >
          Try Again
        </button>
      </div>
    );
  }

  const kpis = isCollege
    ? [
        {
          label: 'Degree Students Enrolled',
          value: data.kpis.students,
          icon: Users,
          color: 'bg-blue-500',
          lightColor: 'bg-blue-50 text-blue-700',
          link: '/institute/students',
        },
        {
          label: 'Professors & Faculty',
          value: data.kpis.teachers,
          icon: GraduationCap,
          color: 'bg-emerald-500',
          lightColor: 'bg-emerald-50 text-emerald-700',
          link: '/institute/teachers',
        },
        {
          label: 'Degree Programs & Tracks',
          value: data.kpis.courses,
          icon: BookOpen,
          color: 'bg-indigo-500',
          lightColor: 'bg-indigo-50 text-indigo-700',
          link: '/institute/courses',
        },
        {
          label: 'Semesters & Divisions',
          value: data.kpis.batches,
          icon: CalendarDays,
          color: 'bg-purple-500',
          lightColor: 'bg-purple-50 text-purple-700',
          link: '/institute/batches',
        },
        {
          label: 'Semester Fee Collected',
          value: `₹${data.kpis.totalFeesCollected.toLocaleString('en-IN')}`,
          icon: CreditCard,
          color: 'bg-amber-500',
          lightColor: 'bg-amber-50 text-amber-700',
          link: '/institute/fees',
        },
        {
          label: 'Lecture & Lab Attendance',
          value: `${data.kpis.latestAttendanceRate}%`,
          icon: ClipboardCheck,
          color: 'bg-teal-500',
          lightColor: 'bg-teal-50 text-teal-700',
          link: '/institute/attendance',
        },
      ]
    : [
        {
          label: 'School Students (LKG - 12th)',
          value: data.kpis.students,
          icon: Users,
          color: 'bg-blue-500',
          lightColor: 'bg-blue-50 text-blue-700',
          link: '/institute/students',
        },
        {
          label: 'Teachers & Class In-Charges',
          value: data.kpis.teachers,
          icon: GraduationCap,
          color: 'bg-emerald-500',
          lightColor: 'bg-emerald-50 text-emerald-700',
          link: '/institute/teachers',
        },
        {
          label: 'Classes & Sections',
          value: data.kpis.batches,
          icon: CalendarDays,
          color: 'bg-purple-500',
          lightColor: 'bg-purple-50 text-purple-700',
          link: '/institute/batches',
        },
        {
          label: 'School Subjects & Curriculum',
          value: data.kpis.courses,
          icon: Layers,
          color: 'bg-indigo-500',
          lightColor: 'bg-indigo-50 text-indigo-700',
          link: '/institute/subjects',
        },
        {
          label: 'School Fees Collected',
          value: `₹${data.kpis.totalFeesCollected.toLocaleString('en-IN')}`,
          icon: CreditCard,
          color: 'bg-amber-500',
          lightColor: 'bg-amber-50 text-amber-700',
          link: '/institute/fees',
        },
        {
          label: 'Daily Roll-Call Attendance',
          value: `${data.kpis.latestAttendanceRate}%`,
          icon: ClipboardCheck,
          color: 'bg-teal-500',
          lightColor: 'bg-teal-50 text-teal-700',
          link: '/institute/attendance',
        },
      ];

  return (
    <div className="space-y-5 sm:space-y-6">
     

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <NavLink
              key={idx}
              to={kpi.link}
              className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all group flex items-center justify-between"
            >
              <div className="space-y-1">
                <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">{kpi.label}</span>
                <p className="text-2xl font-bold text-slate-900 font-heading group-hover:text-indigo-600 transition">
                  {kpi.value}
                </p>
              </div>
              <div className={`p-3 rounded-xl ${kpi.lightColor} transition-transform group-hover:scale-105`}>
                <Icon className="w-5 h-5" />
              </div>
            </NavLink>
          );
        })}
      </div>

      {/* Two Column Section: Recent Enrollments & Upcoming Exams */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Recent Enrollments */}
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
                  <UserPlus className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-slate-900 font-heading text-sm sm:text-base">Recent Enrollments</h3>
              </div>
              <NavLink
                to="/institute/enrollments"
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 transition"
              >
                <span>View all</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </NavLink>
            </div>

            {data.recentEnrollments.length === 0 ? (
              <div className="py-8 text-center text-slate-400 text-xs sm:text-sm">
                No student enrollments recorded yet.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {data.recentEnrollments.map((item) => (
                  <div key={item._id} className="py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-full bg-slate-100 text-indigo-700 flex items-center justify-center font-bold text-xs shrink-0 border border-slate-200">
                        {item.studentId?.firstName?.charAt(0) || 'S'}
                      </div>
                      <div className="truncate">
                        <p className="text-xs sm:text-sm font-semibold text-slate-900 truncate">
                          {item.studentId?.firstName} {item.studentId?.lastName}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate">
                          {item.courseId?.title || item.batchId?.name || 'General Admission'}
                        </p>
                      </div>
                    </div>
                    <span className="text-[11px] text-slate-400 shrink-0 font-medium bg-slate-50 px-2 py-0.5 rounded-md border border-slate-200/60">
                      {new Date(item.enrolledAt).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Upcoming Exams */}
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-purple-50 text-purple-600">
                  <FileCheck2 className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-slate-900 font-heading text-sm sm:text-base">Upcoming Examinations</h3>
              </div>
              <NavLink
                to="/institute/exams"
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 transition"
              >
                <span>Manage</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </NavLink>
            </div>

            {data.upcomingExams.length === 0 ? (
              <div className="py-8 text-center text-slate-400 text-xs sm:text-sm">
                No exams scheduled in the upcoming week.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {data.upcomingExams.map((exam) => (
                  <div key={exam._id} className="py-3 flex items-center justify-between gap-3">
                    <div className="space-y-0.5 min-w-0">
                      <p className="text-xs sm:text-sm font-semibold text-slate-900 truncate">{exam.title}</p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {exam.courseId?.title || exam.batchId?.name || 'All Batches'} • {exam.durationMinutes} mins
                      </p>
                    </div>
                    <span className="px-2.5 py-1 bg-purple-50 text-purple-700 text-[11px] font-semibold rounded-md shrink-0 border border-purple-100">
                      {new Date(exam.startDateTime).toLocaleDateString()}
                    </span>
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

export default InstituteDashboardPage;
