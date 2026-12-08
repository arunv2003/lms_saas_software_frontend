import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  TrendingUp,
  DollarSign,
  Users,
  Download,
  Calendar,
  CheckCircle2,
  GraduationCap,
  Award,
  Filter,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { api } from '../../services/api.js';

interface AnalyticsData {
  kpis: {
    totalStudents: number;
    activeStudents: number;
    totalTeachers: number;
    totalEnrollments: number;
    completionRate: number;
    totalRevenue: number;
    examPassRate: number;
  };
  enrollmentTrend: Array<{ _id: string; enrollments: number }>;
  revenueStats: Array<{ _id: string; revenue: number; orders: number }>;
  attendanceStats: Array<{ _id: string; count: number }>;
  teacherPerformance: Array<{
    _id: string;
    name: string;
    email: string;
    courseCount: number;
    totalStudents: number;
  }>;
}

export const ReportsPage: React.FC = () => {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [exportingType, setExportingType] = useState<string | null>(null);

  // Filters
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [courses, setCourses] = useState<Array<{ _id: string; title: string }>>([]);
  const [selectedCourse, setSelectedCourse] = useState('');

  useEffect(() => {
    fetchCourses();
    fetchAnalytics();
  }, []);

  const fetchCourses = async () => {
    try {
      const res = await api.get('/institute/courses');
      setCourses(res.data.data.courses || []);
    } catch (err) {
      console.error('Failed to load courses for filter:', err);
    }
  };

  const fetchAnalytics = async (courseId?: string, start?: string, end?: string) => {
    try {
      setLoading(true);
      const res = await api.get('/reports/institute', {
        params: {
          courseId: courseId ?? selectedCourse,
          startDate: start ?? startDate,
          endDate: end ?? endDate,
        },
      });
      setData(res.data.data);
    } catch (err) {
      console.error('Error fetching analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleApplyFilter = () => {
    fetchAnalytics(selectedCourse, startDate, endDate);
  };

  const handleExportCSV = async (reportType: string) => {
    try {
      setExportingType(reportType);
      const res = await api.get(`/reports/export/${reportType}`, {
        params: {
          courseId: selectedCourse,
          startDate,
          endDate,
        },
        responseType: 'blob',
      });

      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${reportType}-report-${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
    } catch (err) {
      console.error(`Failed to export ${reportType} CSV:`, err);
      alert(`Could not export ${reportType} CSV report.`);
    } finally {
      setExportingType(null);
    }
  };

  const formattedEnrollments =
    data?.enrollmentTrend.map((item) => ({
      date: item._id,
      enrollments: item.enrollments,
    })) || [];

  const formattedRevenue =
    data?.revenueStats.map((item) => ({
      month: item._id,
      revenue: item.revenue,
    })) || [];

  return (
    <div className="space-y-6">
      {/* Header & Export Dropdown */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 font-heading">Reports & Analytics Hub</h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Real-time multi-dimensional reports, student velocity, revenue metrics and CSV exports.
          </p>
        </div>

        {/* Quick CSV Export Toolbar */}
        <div className="flex flex-wrap items-center gap-2">
          {['students', 'enrollments', 'exam_results', 'revenue', 'attendance'].map((type) => (
            <button
              key={type}
              onClick={() => handleExportCSV(type)}
              disabled={!!exportingType}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 hover:border-indigo-400 hover:text-indigo-600 rounded-xl text-xs font-medium text-slate-700 shadow-2xs transition-colors capitalize disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5" />
              {exportingType === type ? 'Exporting...' : `${type.replace('_', ' ')} CSV`}
            </button>
          ))}
        </div>
      </div>

      {/* Date & Course Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
          <Filter className="w-4 h-4 text-indigo-600" />
          <span>Filters:</span>
        </div>

        <div className="flex-1 min-w-[200px]">
          <select
            value={selectedCourse}
            onChange={(e) => setSelectedCourse(e.target.value)}
            className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">All Courses</option>
            {courses.map((c) => (
              <option key={c._id} value={c._id}>
                {c.title}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800"
            placeholder="Start Date"
          />
          <span className="text-slate-400 text-xs">to</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800"
            placeholder="End Date"
          />
        </div>

        <button
          onClick={handleApplyFilter}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors"
        >
          Apply Filters
        </button>
      </div>

      {loading ? (
        <div className="p-12 text-center text-slate-400 text-sm">Aggregating real-time institution analytics...</div>
      ) : (
        <>
          {/* Summary KPI Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase">Total Students</span>
                <Users className="w-4 h-4 text-indigo-600" />
              </div>
              <p className="text-2xl font-black text-slate-900 mt-2 font-heading">
                {data?.kpis.totalStudents || 0}
              </p>
              <span className="text-xs text-emerald-600 font-medium">
                {data?.kpis.activeStudents || 0} active users
              </span>
            </div>

            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase">Enrollments</span>
                <GraduationCap className="w-4 h-4 text-violet-600" />
              </div>
              <p className="text-2xl font-black text-slate-900 mt-2 font-heading">
                {data?.kpis.totalEnrollments || 0}
              </p>
              <span className="text-xs text-slate-500 font-medium">
                {data?.kpis.completionRate || 0}% completion rate
              </span>
            </div>

            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase">Exam Pass Rate</span>
                <Award className="w-4 h-4 text-amber-500" />
              </div>
              <p className="text-2xl font-black text-slate-900 mt-2 font-heading">
                {data?.kpis.examPassRate || 0}%
              </p>
              <span className="text-xs text-emerald-600 font-medium">Auto & manual evaluated</span>
            </div>

            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase">Total Revenue</span>
                <DollarSign className="w-4 h-4 text-emerald-600" />
              </div>
              <p className="text-2xl font-black text-slate-900 mt-2 font-heading">
                ₹{(data?.kpis.totalRevenue || 0).toLocaleString()}
              </p>
              <span className="text-xs text-slate-500 font-medium">Verified Razorpay GMV</span>
            </div>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Chart 1: Enrollment Velocity */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-indigo-600" />
                  <h3 className="font-bold text-slate-900 font-heading">Enrollment Growth Trend</h3>
                </div>
              </div>

              <div className="h-64 w-full">
                {formattedEnrollments.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-xs text-slate-400">
                    No enrollment timeline data for selected filter.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={formattedEnrollments}>
                      <defs>
                        <linearGradient id="colorEnr" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.4} />
                          <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} tickLine={false} />
                      <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                      <Tooltip />
                      <Area
                        type="monotone"
                        dataKey="enrollments"
                        stroke="#4f46e5"
                        strokeWidth={2}
                        fillOpacity={1}
                        fill="url(#colorEnr)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Chart 2: Revenue Collections */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-emerald-600" />
                  <h3 className="font-bold text-slate-900 font-heading">Monthly Revenue Collections</h3>
                </div>
              </div>

              <div className="h-64 w-full">
                {formattedRevenue.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-xs text-slate-400">
                    No revenue collections recorded for this period.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={formattedRevenue}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} />
                      <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                      <Tooltip />
                      <Bar dataKey="revenue" fill="#10b981" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          </div>

          {/* Teacher Performance Breakdown Table */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900 font-heading text-sm sm:text-base">
              Faculty Teaching Load & Cohort Performance
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 uppercase font-semibold">
                  <tr>
                    <th className="p-3 rounded-l-xl">Instructor Name</th>
                    <th className="p-3">Email</th>
                    <th className="p-3">Active Courses</th>
                    <th className="p-3 rounded-r-xl">Students Mentored</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {data?.teacherPerformance && data.teacherPerformance.length > 0 ? (
                    data.teacherPerformance.map((t) => (
                      <tr key={t._id} className="hover:bg-slate-50/50">
                        <td className="p-3 font-semibold text-slate-900">{t.name}</td>
                        <td className="p-3 text-slate-500">{t.email}</td>
                        <td className="p-3">{t.courseCount} courses</td>
                        <td className="p-3 font-medium text-indigo-600">{t.totalStudents} enrolled</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="p-4 text-center text-slate-400">
                        No instructor metrics available yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
