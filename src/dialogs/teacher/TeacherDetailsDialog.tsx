import React from 'react';
import {
  X,
  GraduationCap,
  IndianRupee,
  CreditCard,
  Landmark,
  FileText,
  ExternalLink,
  ShieldCheck,
  Mail,
  Phone,
  Calendar,
  Building,
  BookOpen,
} from 'lucide-react';
import { type TeacherItem } from '../../views/teacher/TeachersTable.js';

export interface TeacherDetailsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  teacher: TeacherItem | null;
}

export const TeacherDetailsDialog: React.FC<TeacherDetailsDialogProps> = ({ isOpen, onClose, teacher }) => {
  if (!isOpen || !teacher) return null;

  const profile = teacher.profile || {};

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-4 border border-slate-200 my-8 max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-base uppercase shrink-0">
              {teacher.firstName?.[0] || 'T'}
              {teacher.lastName?.[0] || ''}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-slate-900 font-heading text-lg">
                  {teacher.firstName} {teacher.lastName}
                </h3>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                    teacher.status === 'ACTIVE'
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-amber-50 text-amber-700 border border-amber-200'
                  }`}
                >
                  {teacher.status}
                </span>
                {profile.subject && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                    <BookOpen className="w-3 h-3 text-indigo-500" />
                    <span>{profile.subject}</span>
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 font-mono">
                ID: {(typeof teacher.teacherId === 'object' && teacher.teacherId?.teacherId) || (typeof teacher.teacherId === 'string' && teacher.teacherId) || teacher._id}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="space-y-4 overflow-y-auto pr-1 flex-1">
          {/* Quick Info Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-indigo-600 shrink-0" />
              <div className="truncate">
                <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Email</p>
                <p className="text-xs font-semibold text-slate-800 truncate">{teacher.email}</p>
              </div>
            </div>

            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-indigo-600 shrink-0" />
              <div className="truncate">
                <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Phone</p>
                <p className="text-xs font-semibold text-slate-800 truncate">{teacher.phone || 'Not provided'}</p>
              </div>
            </div>

            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 flex items-center gap-2.5">
              <BookOpen className="w-4 h-4 text-indigo-600 shrink-0" />
              <div className="truncate">
                <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Subject</p>
                <p className="text-xs font-semibold text-slate-800 truncate">{profile.subject || 'Not assigned'}</p>
              </div>
            </div>

            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 flex items-center gap-2.5">
              <Calendar className="w-4 h-4 text-indigo-600 shrink-0" />
              <div className="truncate">
                <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Joined Date</p>
                <p className="text-xs font-semibold text-slate-800 truncate">
                  {new Date(teacher.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>

          {/* Salary & Bank Details */}
          <div className="p-4 border border-slate-200 rounded-2xl bg-white space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <Landmark className="w-4 h-4 text-emerald-600" />
                Salary & Bank Account Details
              </span>
              {profile.salary && profile.salary > 0 ? (
                <div className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                  ₹{profile.salary.toLocaleString('en-IN')} / month
                </div>
              ) : (
                <span className="text-xs text-slate-400">Salary not configured</span>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <p className="text-[11px] text-slate-400">Bank Name</p>
                <p className="font-semibold text-slate-800 mt-0.5">{profile.bankName || '—'}</p>
              </div>
              <div>
                <p className="text-[11px] text-slate-400">Account Holder</p>
                <p className="font-semibold text-slate-800 mt-0.5">{profile.accountHolderName || '—'}</p>
              </div>
              <div>
                <p className="text-[11px] text-slate-400">Account Number</p>
                <p className="font-semibold text-slate-800 font-mono mt-0.5">{profile.accountNumber || '—'}</p>
              </div>
              <div>
                <p className="text-[11px] text-slate-400">IFSC Code</p>
                <p className="font-semibold text-slate-800 font-mono mt-0.5">{profile.ifscCode || '—'}</p>
              </div>
            </div>
          </div>

          {/* Educational Qualifications */}
          <div className="p-4 border border-slate-200 rounded-2xl bg-white space-y-3">
            <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5 border-b border-slate-100 pb-2">
              <GraduationCap className="w-4 h-4 text-indigo-600" />
              Educational Qualifications & Degree Documents
            </span>

            <div className="space-y-2.5">
              {/* Post Graduation */}
              <div className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-purple-600">
                    Post Graduation (PG)
                  </span>
                  <p className="text-xs font-semibold text-slate-800 mt-0.5">
                    {profile.postGraduation || 'Not specified'}
                  </p>
                </div>
                {profile.postGraduationDocUrl && (
                  <a
                    href={profile.postGraduationDocUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 bg-white border border-indigo-200 rounded-lg shadow-2xs hover:bg-indigo-50 transition"
                  >
                    <FileText className="w-3.5 h-3.5 text-indigo-500" />
                    <span>View PG Degree</span>
                    <ExternalLink className="w-2.5 h-2.5 opacity-70" />
                  </a>
                )}
              </div>

              {/* Graduation */}
              <div className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">
                    Graduation (Undergraduate)
                  </span>
                  <p className="text-xs font-semibold text-slate-800 mt-0.5">
                    {profile.graduation || profile.education || profile.qualification || 'Not specified'}
                  </p>
                </div>
                {(profile.graduationDocUrl || profile.degreeUrl) && (
                  <a
                    href={profile.graduationDocUrl || profile.degreeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 bg-white border border-indigo-200 rounded-lg shadow-2xs hover:bg-indigo-50 transition"
                  >
                    <FileText className="w-3.5 h-3.5 text-indigo-500" />
                    <span>View Degree</span>
                    <ExternalLink className="w-2.5 h-2.5 opacity-70" />
                  </a>
                )}
              </div>

              {/* 12th */}
              <div className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">
                    12th / Senior Secondary
                  </span>
                  <p className="text-xs font-semibold text-slate-800 mt-0.5">
                    {profile.education12th || 'Not specified'}
                  </p>
                </div>
                {profile.education12thDocUrl && (
                  <a
                    href={profile.education12thDocUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 bg-white border border-indigo-200 rounded-lg shadow-2xs hover:bg-indigo-50 transition"
                  >
                    <FileText className="w-3.5 h-3.5 text-indigo-500" />
                    <span>View Marksheet</span>
                    <ExternalLink className="w-2.5 h-2.5 opacity-70" />
                  </a>
                )}
              </div>

              {/* 10th */}
              <div className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-teal-600">
                    10th / Secondary (Tenth)
                  </span>
                  <p className="text-xs font-semibold text-slate-800 mt-0.5">
                    {profile.education10th || 'Not specified'}
                  </p>
                </div>
                {profile.education10thDocUrl && (
                  <a
                    href={profile.education10thDocUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 bg-white border border-indigo-200 rounded-lg shadow-2xs hover:bg-indigo-50 transition"
                  >
                    <FileText className="w-3.5 h-3.5 text-indigo-500" />
                    <span>View Marksheet</span>
                    <ExternalLink className="w-2.5 h-2.5 opacity-70" />
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* KYC Documents (Aadhaar & PAN) */}
          <div className="p-4 border border-slate-200 rounded-2xl bg-white space-y-3">
            <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5 border-b border-slate-100 pb-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              KYC Documents (Aadhaar Card & PAN Card)
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Aadhaar */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 space-y-2">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Aadhaar Card Number
                  </span>
                  <p className="text-xs font-semibold text-slate-800 font-mono mt-0.5">
                    {profile.aadhaarNumber || 'Not provided'}
                  </p>
                </div>
                {profile.aadhaarDocUrl ? (
                  <a
                    href={profile.aadhaarDocUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 bg-white border border-indigo-200 rounded-lg shadow-2xs hover:bg-indigo-50 transition"
                  >
                    <FileText className="w-3.5 h-3.5 text-indigo-500" />
                    <span>View Aadhaar Card</span>
                    <ExternalLink className="w-2.5 h-2.5 opacity-70" />
                  </a>
                ) : (
                  <span className="text-[11px] text-slate-400 block">No document uploaded</span>
                )}
              </div>

              {/* PAN */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 space-y-2">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    PAN Card Number
                  </span>
                  <p className="text-xs font-semibold text-slate-800 font-mono uppercase mt-0.5">
                    {profile.panNumber || 'Not provided'}
                  </p>
                </div>
                {profile.panDocUrl ? (
                  <a
                    href={profile.panDocUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 bg-white border border-indigo-200 rounded-lg shadow-2xs hover:bg-indigo-50 transition"
                  >
                    <FileText className="w-3.5 h-3.5 text-indigo-500" />
                    <span>View PAN Card</span>
                    <ExternalLink className="w-2.5 h-2.5 opacity-70" />
                  </a>
                ) : (
                  <span className="text-[11px] text-slate-400 block">No document uploaded</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end pt-3 border-t border-slate-100 shrink-0">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-xl text-xs font-semibold transition cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default TeacherDetailsDialog;

