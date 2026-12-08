import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  FileCheck,
  FileText,
  GraduationCap,
  Mail,
  Phone,
  Printer,
  School,
  TrendingUp,
  UserCheck,
  Users,
  XCircle,
  AlertCircle,
  Building2,
  MapPin,
  CreditCard,
  KeyRound,
  Eye,
  EyeOff,
  Copy,
  Check,
  Camera,
  ShieldCheck,
  Edit2,
  X,
} from 'lucide-react';
import { api } from '../../services/api.js';

interface ExamResultItem {
  _id: string;
  title: string;
  course?: { _id: string; title: string };
  batch?: { _id: string; name: string };
  subject?: { _id: string; name: string; code: string };
  totalMarks: number;
  passingMarks: number;
  hasPractical?: boolean;
  theoryMarks?: number;
  practicalMarks?: number;
  startDateTime: string;
  endDateTime: string;
  status: string;
  result?: {
    submissionId: string;
    theoryScore?: number;
    practicalScore?: number;
    totalScore?: number;
    percentage?: number;
    passed?: boolean;
    status: string;
    gradedBy?: { firstName: string; lastName: string; role: string };
    gradedAt?: string;
    remarks?: string;
  } | null;
}

export const StudentDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [student, setStudent] = useState<any>(null);
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [examResults, setExamResults] = useState<ExamResultItem[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [attendanceSummary, setAttendanceSummary] = useState<any>(null);

  // Password & Security State
  const [showPassword, setShowPassword] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedPassword, setCopiedPassword] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [passwordUpdating, setPasswordUpdating] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      fetchStudentDetails(id);
    }
  }, [id]);

  const fetchStudentDetails = async (studentId: string) => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.get(`/institute/students/${studentId}`);
      const data = res.data?.data;
      setStudent(data.student);
      setEnrollments(data.enrollments || []);
      setExamResults(data.examResults || []);
      setSummary(data.summary || null);
      setAttendanceSummary(data.attendanceSummary || null);
    } catch (err: any) {
      console.error('Error fetching student details:', err);
      setError(err.response?.data?.message || 'Failed to load student details.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text: string, type: 'email' | 'password') => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    if (type === 'email') {
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } else {
      setCopiedPassword(true);
      setTimeout(() => setCopiedPassword(false), 2000);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 6) {
      alert('Password must be at least 6 characters.');
      return;
    }
    try {
      setPasswordUpdating(true);
      await api.put(`/institute/members/${student._id}`, { password: newPassword });
      setStudent((prev: any) => ({ ...prev, initialPassword: newPassword }));
      setPasswordSuccess('Password successfully updated!');
      setTimeout(() => {
        setIsPasswordModalOpen(false);
        setPasswordSuccess(null);
        setNewPassword('');
      }, 1200);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to update password.');
    } finally {
      setPasswordUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[500px] flex flex-col items-center justify-center p-8 text-slate-500">
        <div className="w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin mb-3"></div>
        <p className="text-sm font-medium">Loading comprehensive student profile & results...</p>
      </div>
    );
  }

  if (error || !student) {
    return (
      <div className="p-8 text-center bg-white rounded-2xl border border-rose-200 shadow-xs max-w-lg mx-auto my-12">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-3" />
        <h2 className="text-lg font-bold text-slate-900 font-heading">Student Profile Not Found</h2>
        <p className="text-xs text-slate-500 mt-1">{error || 'Unable to load student information.'}</p>
        <button
          onClick={() => navigate('/institute/students')}
          className="mt-5 inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-semibold hover:bg-indigo-700 transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Students Directory</span>
        </button>
      </div>
    );
  }

  const p = student.profile || {};
  const studentIdDisplay =
    (typeof student.studentId === 'object' && student.studentId?.studentId) ||
    p.studentId ||
    student.rollNumber ||
    student._id.slice(-6).toUpperCase();

  const currentPassword = student.initialPassword || p.initialPassword || '';

  return (
    <div className="space-y-6 pb-12">
      {/* 1. Header with Back button and Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/institute/students')}
            className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-indigo-600 transition shadow-xs cursor-pointer"
            title="Back to Students Directory"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 font-heading">
                {student.firstName} {student.lastName}
              </h1>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                  student.status === 'ACTIVE'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-amber-50 text-amber-700 border border-amber-200'
                }`}
              >
                {student.status.replace(/_/g, ' ')}
              </span>
            </div>
            <p className="text-xs text-slate-500 font-mono mt-0.5">
              Roll / Student ID: <strong className="text-slate-800">{studentIdDisplay}</strong> • Enrolled:{' '}
              {new Date(student.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
          <button
            onClick={() => window.print()}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold shadow-xs transition cursor-pointer"
          >
            <Printer className="w-4 h-4 text-slate-500" />
            <span>Print Report Card</span>
          </button>
        </div>
      </div>

      {/* 2. Top Profile Hero Card: PHOTO, NAME, EMAIL, ID, STATUS */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
          {/* Student Photo */}
          <div className="relative group shrink-0">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-indigo-50 border-2 border-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-3xl uppercase overflow-hidden shadow-xs">
              {student.avatarUrl ? (
                <img
                  src={student.avatarUrl}
                  alt={`${student.firstName} ${student.lastName}`}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="font-heading">
                  {student.firstName?.[0] || 'S'}
                  {student.lastName?.[0] || ''}
                </span>
              )}
            </div>
          </div>

          {/* Student Details & Credentials */}
          <div className="flex-1 space-y-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 font-heading">
                  {student.firstName} {student.lastName}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5 flex-wrap">
                  <span className="font-semibold text-indigo-600">
                    {p.admissionClass || p.degreeProgram || 'General Student'}
                  </span>
                  {p.academicStream && <span>• {p.academicStream}</span>}
                  <span>• ID: <strong className="font-mono text-slate-800">{studentIdDisplay}</strong></span>
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                    student.status === 'ACTIVE'
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-amber-50 text-amber-700 border border-amber-200'
                  }`}
                >
                  {student.status.replace(/_/g, ' ')}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs">
              {/* Email */}
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <Mail className="w-4 h-4 text-indigo-600 shrink-0" />
                <div className="min-w-0">
                  <span className="text-[10px] text-slate-400 block font-medium">Student Email</span>
                  <span className="font-semibold text-slate-800 truncate block">{student.email}</span>
                </div>
              </div>

              {/* Phone */}
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <Phone className="w-4 h-4 text-indigo-600 shrink-0" />
                <div className="min-w-0">
                  <span className="text-[10px] text-slate-400 block font-medium">Phone Number</span>
                  <span className="font-semibold text-slate-800 font-mono block">
                    {student.phone || p.phone || 'Not provided'}
                  </span>
                </div>
              </div>

              {/* Enrolled Date */}
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <Calendar className="w-4 h-4 text-indigo-600 shrink-0" />
                <div className="min-w-0">
                  <span className="text-[10px] text-slate-400 block font-medium">Admission Date</span>
                  <span className="font-semibold text-slate-800 block">
                    {new Date(student.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. 🔐 STUDENT LOGIN CREDENTIALS & PASSWORD CARD */}
      <div className="bg-white rounded-2xl border border-indigo-100 shadow-xs p-5 bg-gradient-to-r from-indigo-50/30 via-white to-purple-50/30">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-indigo-100/80 pb-3.5 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
              <KeyRound className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 font-heading">
                Student Portal Login Credentials (Email & Password)
              </h3>
              <p className="text-xs text-slate-500">
                Student uses these credentials to log into their web portal and mobile app.
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsPasswordModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-xs transition cursor-pointer self-start sm:self-auto"
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>Reset / Change Password</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Email Credential Box */}
          <div className="p-3.5 rounded-xl bg-white border border-slate-200 flex items-center justify-between gap-3">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Login Username / Email
              </span>
              <p className="font-mono font-semibold text-slate-900 text-sm mt-0.5">{student.email}</p>
            </div>
            <button
              onClick={() => handleCopy(student.email, 'email')}
              className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition cursor-pointer"
              title="Copy Email"
            >
              {copiedEmail ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>

          {/* Password Credential Box */}
          <div className="p-3.5 rounded-xl bg-white border border-slate-200 flex items-center justify-between gap-3">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Account Password
              </span>
              <p className="font-mono font-semibold text-slate-900 text-sm mt-0.5">
                {currentPassword ? (
                  showPassword ? currentPassword : '••••••••••••'
                ) : (
                  <span className="text-slate-400 italic font-sans text-xs">Default encrypted password active</span>
                )}
              </p>
            </div>

            <div className="flex items-center gap-1">
              {currentPassword && (
                <>
                  <button
                    onClick={() => setShowPassword(!showPassword)}
                    className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition cursor-pointer"
                    title={showPassword ? 'Hide Password' : 'Show Password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => handleCopy(currentPassword, 'password')}
                    className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition cursor-pointer"
                    title="Copy Password"
                  >
                    {copiedPassword ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 4. 👨‍👩‍👦 PARENT / GUARDIAN DETAILS CARD */}
      <div className="bg-white rounded-2xl border border-purple-100 shadow-xs p-5 bg-gradient-to-r from-purple-50/20 via-white to-pink-50/20">
        <div className="flex items-center gap-2.5 border-b border-purple-100 pb-3 mb-4">
          <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center shrink-0">
            <Users className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 font-heading">
              Parent & Guardian Information
            </h3>
            <p className="text-xs text-slate-500">
              Primary guardian contact and family communication details.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
          <div className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-0.5">
            <span className="text-[10px] text-slate-400 uppercase font-semibold block">
              Parent / Guardian Name
            </span>
            <strong className="text-slate-900 text-sm block">
              {p.parentName || 'Not specified'}
            </strong>
            {p.parentRelation && (
              <span className="text-[10px] font-medium text-purple-700 bg-purple-50 px-1.5 py-0.2 rounded-md border border-purple-100 inline-block mt-0.5">
                Relation: {p.parentRelation}
              </span>
            )}
          </div>

          <div className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-0.5">
            <span className="text-[10px] text-slate-400 uppercase font-semibold block">
              Parent Phone Number
            </span>
            <strong className="text-slate-800 font-mono text-sm block">
              {p.parentPhone || 'Not provided'}
            </strong>
          </div>

          <div className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-0.5">
            <span className="text-[10px] text-slate-400 uppercase font-semibold block">
              Parent Email Address
            </span>
            <strong className="text-slate-800 break-all text-xs block">
              {p.parentEmail || 'Not provided'}
            </strong>
          </div>

          <div className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-0.5">
            <span className="text-[10px] text-slate-400 uppercase font-semibold block">
              Parent Aadhaar / ID
            </span>
            <strong className="text-slate-800 font-mono text-xs block">
              {p.parentAadhaarNumber || 'Not provided'}
            </strong>
          </div>
        </div>
      </div>

      {/* 5. Key Metric KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Overall Percentage */}
        <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Overall Score</p>
            <p className="text-lg font-bold text-slate-900">
              {summary?.averagePercentage !== null && summary?.averagePercentage !== undefined
                ? `${summary.averagePercentage}%`
                : 'Pending'}
            </p>
            <span className="text-[10px] text-emerald-600 font-medium">
              {summary?.passedCount || 0} Passed • {summary?.failedCount || 0} Failed
            </span>
          </div>
        </div>

        {/* Exams Evaluated */}
        <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Exam Submissions</p>
            <p className="text-lg font-bold text-slate-900">
              {summary?.evaluatedExams || 0} / {summary?.totalExams || 0}
            </p>
            <span className="text-[10px] text-slate-500 font-medium">Evaluated assessments</span>
          </div>
        </div>

        {/* Attendance Score */}
        <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-blue-50 border border-blue-100 text-blue-700 flex items-center justify-center shrink-0">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Attendance Rate</p>
            <p className="text-lg font-bold text-slate-900">
              {attendanceSummary ? `${attendanceSummary.percentage}%` : 'N/A'}
            </p>
            <span className="text-[10px] text-blue-600 font-medium">
              {attendanceSummary ? `${attendanceSummary.presentDays} Present / ${attendanceSummary.totalDays} Days` : 'Records linked'}
            </span>
          </div>
        </div>

        {/* Program Track */}
        <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-purple-50 border border-purple-100 text-purple-700 flex items-center justify-center shrink-0">
            <School className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Academic Track</p>
            <p className="text-xs font-bold text-slate-900 truncate">
              {p.admissionClass || p.degreeProgram || 'General'}
            </p>
            <span className="text-[10px] text-slate-500 block truncate">
              {p.academicStream || 'Standard Curriculum'}
            </span>
          </div>
        </div>
      </div>

      {/* 6. 📊 EXAM RESULTS & MARKSHEETS TABLE */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 bg-slate-50/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 font-heading">
                Subject Marksheets & Exam Results
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Internal sessional tests, term examinations, and marks secured with % percentage.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200">
              Passed: {summary?.passedCount || 0}
            </span>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-rose-50 text-rose-800 border border-rose-200">
              Failed: {summary?.failedCount || 0}
            </span>
          </div>
        </div>

        <div className="p-5">
          {examResults.length === 0 ? (
            <div className="p-8 text-center text-slate-400 flex flex-col items-center justify-center">
              <Award className="w-10 h-10 text-slate-300 mb-2" />
              <p className="font-semibold text-slate-700 text-sm">No exam marks entered yet</p>
              <p className="text-xs text-slate-400 mt-1 max-w-sm">
                Once exam marks are uploaded via Excel or entered from the Exam module, subject scorecards will display here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-200/80">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                    <th className="py-3 px-4">Subject & Exam Title</th>
                    <th className="py-3 px-4">Subject ID / Code</th>
                    <th className="py-3 px-4">Course & Batch</th>
                    <th className="py-3 px-4 text-center">Marks Breakdown</th>
                    <th className="py-3 px-4 text-center">Marks Obtained</th>
                    <th className="py-3 px-4 text-center">Percentage (%)</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-right">Evaluator & Remarks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {examResults.map((item) => {
                    const res = item.result;
                    const hasResult = res && res.totalScore !== undefined && res.totalScore !== null;
                    const isPassed = res?.passed;

                    return (
                      <tr key={item._id} className="hover:bg-slate-50/60 transition">
                        {/* Exam Title & Subject */}
                        <td className="py-3.5 px-4">
                          <p className="font-semibold text-slate-900">{item.title}</p>
                          {item.subject?.name && (
                            <span className="inline-flex items-center gap-1 mt-0.5 px-1.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[10px] font-semibold border border-indigo-100">
                              <BookOpen className="w-2.5 h-2.5" />
                              {item.subject.name}
                            </span>
                          )}
                        </td>

                        {/* Subject Code */}
                        <td className="py-3.5 px-4 font-mono font-medium text-slate-700">
                          {item.subject?.code ? (
                            <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-800 border border-slate-200 text-[11px]">
                              {item.subject.code}
                            </span>
                          ) : (
                            <span className="text-slate-400">-</span>
                          )}
                        </td>

                        {/* Course & Batch */}
                        <td className="py-3.5 px-4">
                          <p className="text-slate-800 font-medium">{item.course?.title || '-'}</p>
                          <p className="text-[10px] text-slate-400 mt-0.5">{item.batch?.name || '-'}</p>
                        </td>

                        {/* Marks Breakdown */}
                        <td className="py-3.5 px-4 text-center">
                          {item.hasPractical ? (
                            <div className="text-[11px] space-y-0.5">
                              <span className="block text-slate-600">
                                Theory: <strong className="text-slate-800">{res?.theoryScore ?? '-'}</strong> / {item.theoryMarks}
                              </span>
                              <span className="block text-slate-600">
                                Lab: <strong className="text-slate-800">{res?.practicalScore ?? '-'}</strong> / {item.practicalMarks}
                              </span>
                            </div>
                          ) : (
                            <span className="text-slate-600 font-medium">
                              Max: {item.totalMarks} (Pass: {item.passingMarks})
                            </span>
                          )}
                        </td>

                        {/* Marks Obtained */}
                        <td className="py-3.5 px-4 text-center">
                          {hasResult ? (
                            <span className="font-bold text-sm text-slate-900">
                              {res?.totalScore} <span className="text-xs text-slate-400 font-normal">/ {item.totalMarks}</span>
                            </span>
                          ) : (
                            <span className="text-slate-400 italic text-[11px]">Pending</span>
                          )}
                        </td>

                        {/* Percentage */}
                        <td className="py-3.5 px-4 text-center">
                          {hasResult && res?.percentage !== undefined ? (
                            <span
                              className={`inline-block px-2.5 py-1 rounded-lg font-bold text-xs ${
                                isPassed
                                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                  : 'bg-rose-50 text-rose-800 border border-rose-200'
                              }`}
                            >
                              {res.percentage}%
                            </span>
                          ) : (
                            <span className="text-slate-400">-</span>
                          )}
                        </td>

                        {/* Result Status */}
                        <td className="py-3.5 px-4 text-center">
                          {hasResult ? (
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                isPassed
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-rose-50 text-rose-700 border border-rose-200'
                              }`}
                            >
                              {isPassed ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                              <span>{isPassed ? 'PASSED' : 'FAILED'}</span>
                            </span>
                          ) : (
                            <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-50 text-amber-700 border border-amber-200">
                              UNEVALUATED
                            </span>
                          )}
                        </td>

                        {/* Evaluator & Remarks */}
                        <td className="py-3.5 px-4 text-right">
                          {res?.gradedBy ? (
                            <div>
                              <p className="font-semibold text-slate-800 text-[11px]">
                                {res.gradedBy.firstName} {res.gradedBy.lastName}
                              </p>
                              <span className="text-[10px] text-slate-400 capitalize block">
                                {res.gradedBy.role?.replace(/_/g, ' ')}
                              </span>
                            </div>
                          ) : (
                            <span className="text-slate-400 text-xs">-</span>
                          )}
                          {res?.remarks && (
                            <p className="text-[10px] text-indigo-600 mt-1 italic max-w-[160px] ml-auto truncate">
                              "{res.remarks}"
                            </p>
                          )}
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

      {/* 7. 🎓 ACADEMIC TRACK & ENROLLED COURSES */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 space-y-4">
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
          <div className="w-8 h-8 rounded-xl bg-purple-50 border border-purple-100 text-purple-700 flex items-center justify-center shrink-0">
            <School className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 font-heading">
              Academic Track & Course Enrollments
            </h3>
            <p className="text-xs text-slate-400">Class, Program, Major stream, and linked batches.</p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div className="p-3 bg-slate-50/75 rounded-xl border border-slate-100">
            <span className="text-[11px] text-slate-400 block mb-0.5">Class / Program</span>
            <strong className="text-slate-800 text-sm">{p.admissionClass || '-'}</strong>
          </div>
          <div className="p-3 bg-slate-50/75 rounded-xl border border-slate-100">
            <span className="text-[11px] text-slate-400 block mb-0.5">Degree / Award</span>
            <strong className="text-slate-800 text-sm">{p.degreeProgram || '-'}</strong>
          </div>
          <div className="p-3 bg-slate-50/75 rounded-xl border border-slate-100">
            <span className="text-[11px] text-slate-400 block mb-0.5">Stream / Major Branch</span>
            <strong className="text-slate-800 text-sm">{p.academicStream || '-'}</strong>
          </div>
          <div className="p-3 bg-slate-50/75 rounded-xl border border-slate-100">
            <span className="text-[11px] text-slate-400 block mb-0.5">Academic Year</span>
            <strong className="text-slate-800 text-sm">{p.academicYear || '-'}</strong>
          </div>
        </div>

        {/* Linked Batches */}
        <div>
          <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5">
            Enrolled Batches ({enrollments.length})
          </h4>
          {enrollments.length === 0 ? (
            <p className="text-xs text-slate-400 italic">No batches enrolled.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {enrollments.map((en: any) => (
                <div key={en._id} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-1">
                  <p className="font-bold text-slate-900 text-xs">{en.courseId?.title || 'Course'}</p>
                  <p className="text-xs text-indigo-600 font-medium">{en.batchId?.name || 'Class / Batch'}</p>
                  <span className="text-[10px] text-slate-400 font-mono block">
                    Code: {en.batchId?.code || '-'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 8. 👤 ADDITIONAL PERSONAL & RESIDENTIAL INFO */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 space-y-3.5">
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
          <div className="w-8 h-8 rounded-xl bg-blue-50 border border-blue-100 text-blue-700 flex items-center justify-center shrink-0">
            <UserCheck className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 font-heading">
              Additional Demographic & Identity Information
            </h3>
            <p className="text-xs text-slate-400">Gender, Date of Birth, Aadhaar, and Address.</p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3 bg-slate-50/75 rounded-xl border border-slate-100 space-y-0.5">
            <span className="text-[10px] text-slate-400 block">Gender</span>
            <strong className="text-slate-800 capitalize">{p.gender || '-'}</strong>
          </div>
          <div className="p-3 bg-slate-50/75 rounded-xl border border-slate-100 space-y-0.5">
            <span className="text-[10px] text-slate-400 block">Date of Birth</span>
            <strong className="text-slate-800">
              {p.dateOfBirth ? new Date(p.dateOfBirth).toLocaleDateString() : '-'}
            </strong>
          </div>
          <div className="p-3 bg-slate-50/75 rounded-xl border border-slate-100 space-y-0.5">
            <span className="text-[10px] text-slate-400 block">Aadhaar Number</span>
            <strong className="text-slate-800 font-mono">{p.aadhaarNumber || '-'}</strong>
          </div>
          <div className="p-3 bg-slate-50/75 rounded-xl border border-slate-100 space-y-0.5">
            <span className="text-[10px] text-slate-400 block">PAN Number</span>
            <strong className="text-slate-800 font-mono">{p.panNumber || '-'}</strong>
          </div>
        </div>

        {p.address && (
          <div className="p-3 bg-slate-50/75 rounded-xl border border-slate-100 text-xs">
            <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider mb-0.5">
              Residential Address
            </span>
            <p className="text-slate-800">{p.address}</p>
          </div>
        )}
      </div>

      {/* 9. 📜 MARKSHEETS & CERTIFICATES */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 space-y-3.5">
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
          <div className="w-8 h-8 rounded-xl bg-amber-50 border border-amber-100 text-amber-700 flex items-center justify-center shrink-0">
            <FileCheck className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 font-heading">
              Marksheets, Transfer Certificates & Uploaded Documents
            </h3>
            <p className="text-xs text-slate-400">Previous academic marksheets and attached certificates.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* 10th Marksheet */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              10th Marksheet
            </span>
            <p className="font-bold text-slate-900 text-sm">
              {p.education10thMarks ? `${p.education10thMarks} Marks` : 'Attached'}
            </p>
            {p.education10thDocUrl ? (
              <a
                href={p.education10thDocUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
              >
                <span>View 10th Marksheet</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            ) : (
              <span className="text-[11px] text-slate-400 italic">No document link</span>
            )}
          </div>

          {/* 12th Marksheet */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              12th Marksheet
            </span>
            <p className="font-bold text-slate-900 text-sm">
              {p.education12thMarks ? `${p.education12thMarks} Marks` : 'Attached'}
            </p>
            {p.education12thDocUrl ? (
              <a
                href={p.education12thDocUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
              >
                <span>View 12th Marksheet</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            ) : (
              <span className="text-[11px] text-slate-400 italic">No document link</span>
            )}
          </div>

          {/* No Dues / TC */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Transfer Certificate (TC) / No Dues
            </span>
            <p className="font-bold text-slate-900 text-sm">Attached</p>
            {p.transferCertificateDocUrl || p.noDuesDocUrl ? (
              <a
                href={p.transferCertificateDocUrl || p.noDuesDocUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
              >
                <span>View Certificate</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            ) : (
              <span className="text-[11px] text-slate-400 italic">No certificate link</span>
            )}
          </div>
        </div>
      </div>

      {/* 10. 📅 ATTENDANCE SUMMARY */}
      {attendanceSummary && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 space-y-3.5">
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
            <div className="w-8 h-8 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 font-heading">Attendance Record Overview</h3>
              <p className="text-xs text-slate-400">Classroom attendance statistics for this student.</p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 text-center">
              <span className="text-[11px] text-slate-400 uppercase font-semibold">Total Days</span>
              <p className="text-xl font-bold text-slate-900 mt-1">{attendanceSummary.totalDays}</p>
            </div>
            <div className="p-3.5 rounded-xl border border-emerald-200 bg-emerald-50 text-center">
              <span className="text-[11px] text-emerald-700 uppercase font-semibold">Present Days</span>
              <p className="text-xl font-bold text-emerald-800 mt-1">{attendanceSummary.presentDays}</p>
            </div>
            <div className="p-3.5 rounded-xl border border-rose-200 bg-rose-50 text-center">
              <span className="text-[11px] text-rose-700 uppercase font-semibold">Absent Days</span>
              <p className="text-xl font-bold text-rose-800 mt-1">{attendanceSummary.absentDays}</p>
            </div>
            <div className="p-3.5 rounded-xl border border-indigo-200 bg-indigo-50 text-center">
              <span className="text-[11px] text-indigo-700 uppercase font-semibold">Attendance %</span>
              <p className="text-xl font-bold text-indigo-800 mt-1">{attendanceSummary.percentage}%</p>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: RESET / CHANGE PASSWORD */}
      {isPasswordModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center">
                  <KeyRound className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-slate-900 font-heading text-sm">
                  Update Student Password
                </h3>
              </div>
              <button
                onClick={() => setIsPasswordModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {passwordSuccess ? (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-center text-xs font-medium flex items-center justify-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>{passwordSuccess}</span>
              </div>
            ) : (
              <form onSubmit={handleUpdatePassword} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Student Login Email
                  </label>
                  <input
                    type="text"
                    disabled
                    value={student.email}
                    className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-xl text-xs text-slate-600 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    New Password <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password (min 6 characters)"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-600 font-mono"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">
                    Admin can set or change the password directly for this student.
                  </p>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsPasswordModalOpen(false)}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={passwordUpdating}
                    className="px-4 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition shadow-xs cursor-pointer disabled:opacity-50"
                  >
                    {passwordUpdating ? 'Updating...' : 'Save Password'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentDetailPage;
