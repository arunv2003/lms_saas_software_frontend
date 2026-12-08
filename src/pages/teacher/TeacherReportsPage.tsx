import React, { useEffect, useState } from 'react';
import api from '../../services/api.js';
import {
  BarChart3,
  CheckCircle,
  FileText,
  GraduationCap,
  Percent,
  AlertCircle,
  Download,
  Users,
  Award,
} from 'lucide-react';

export const TeacherReportsPage: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [exportingType, setExportingType] = useState<string | null>(null);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const res = await api.get('/reports/teacher');
      setData(res.data?.data || null);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch performance reports.');
    } finally {
      setLoading(false);
    }
  };

  const handleExportCSV = async (reportType: string) => {
    try {
      setExportingType(reportType);
      const res = await api.get(`/reports/export/${reportType}`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `teacher-${reportType}-${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
    } catch (err) {
      console.error(`Failed to export ${reportType}:`, err);
      alert(`Could not export ${reportType} CSV.`);
    } finally {
      setExportingType(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Faculty Performance & Analytics</h1>
          <p className="text-sm text-slate-500 mt-1">
            Review your cohort student metrics, exam pass distributions, grading velocity and export CSV summaries.
          </p>
        </div>

        {/* Quick CSV Export Buttons */}
        <div className="flex items-center gap-2">
          {['exam_results', 'attendance', 'enrollments'].map((type) => (
            <button
              key={type}
              onClick={() => handleExportCSV(type)}
              disabled={!!exportingType}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 hover:border-emerald-500 hover:text-emerald-700 rounded-xl text-xs font-semibold text-slate-700 shadow-2xs transition-colors capitalize disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5" />
              {exportingType === type ? 'Exporting...' : `${type.replace('_', ' ')} CSV`}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm flex items-center space-x-2">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase">Assigned Courses</span>
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <GraduationCap className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-slate-900 mt-3 font-heading">
            {data?.kpis?.assignedCoursesCount ?? 0}
          </div>
          <p className="text-xs text-slate-400 mt-1">Active curricula instructed</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase">Enrolled Students</span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-slate-900 mt-3 font-heading">
            {data?.kpis?.totalEnrolledStudents ?? 0}
          </div>
          <p className="text-xs text-slate-400 mt-1">Active student learners</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase">Pending Grading</span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-slate-900 mt-3 font-heading">
            {data?.kpis?.pendingAssignmentsToGrade ?? 0}
          </div>
          <p className="text-xs text-slate-400 mt-1">Submissions awaiting review</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase">Exam Pass Rate</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Award className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-slate-900 mt-3 font-heading">
            {data?.kpis?.examPassPercentage ?? 100}%
          </div>
          <p className="text-xs text-slate-400 mt-1">Avg Score: {data?.kpis?.examAverageScore ?? 0}</p>
        </div>
      </div>

      {/* Courses Assigned List */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
        <h3 className="text-base font-bold text-slate-900">Your Assigned Active Courses</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {data?.assignedCourses && data.assignedCourses.length > 0 ? (
            data.assignedCourses.map((c: any) => (
              <div key={c._id} className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 flex flex-col justify-between">
                <span className="font-semibold text-slate-800 text-sm">{c.title}</span>
                <span className="text-xs text-slate-400 mt-2 font-mono">ID: {c._id}</span>
              </div>
            ))
          ) : (
            <p className="text-xs text-slate-400 col-span-3">No courses assigned yet.</p>
          )}
        </div>
      </div>
    </div>
  );
};
