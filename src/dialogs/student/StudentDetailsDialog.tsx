import React from 'react';
import {
  X,
  Mail,
  Phone,
  GraduationCap,
  Users,
  ShieldCheck,
  CreditCard,
  Landmark,
  FileText,
  ExternalLink,
  Calendar,
  School,
  CheckCircle2,
  Edit2,
} from 'lucide-react';
import { StudentItem } from '../../views/student/StudentsTable.js';

export interface StudentDetailsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  student: StudentItem | null;
  onEdit?: (student: StudentItem) => void;
}

export const StudentDetailsDialog: React.FC<StudentDetailsDialogProps> = ({
  isOpen,
  onClose,
  student,
  onEdit,
}) => {
  if (!isOpen || !student) return null;

  const profile = student.profile || {};

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-4 border border-slate-200 my-8 max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-lg uppercase overflow-hidden shrink-0">
              {student.avatarUrl ? (
                <img src={student.avatarUrl} alt="" className="w-full h-full object-cover" />
              ) : (
                <span>
                  {student.firstName?.[0] || 'S'}
                  {student.lastName?.[0] || ''}
                </span>
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-slate-900 font-heading text-lg">
                  {student.firstName} {student.lastName}
                </h3>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                    student.status === 'ACTIVE'
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-amber-50 text-amber-700 border border-amber-200'
                  }`}
                >
                  {student.status.replace('_', ' ')}
                </span>
              </div>
              <p className="text-xs text-slate-500 font-mono mt-0.5">
                Student ID: {(typeof student.studentId === 'object' && student.studentId?.studentId) || (typeof student.studentId === 'string' && student.studentId) || student._id}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {onEdit && (
              <button
                onClick={() => {
                  onClose();
                  onEdit(student);
                }}
                className="px-3 py-1.5 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer border border-indigo-100"
                title="Edit Student Profile"
              >
                <Edit2 className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Details Container */}
        <div className="space-y-4 overflow-y-auto pr-1 flex-1 text-xs">
          {/* 1. Academic & Admission Info */}
          <div className="p-4 border border-indigo-100 bg-indigo-50/20 rounded-2xl space-y-2.5">
            <span className="text-xs font-bold text-indigo-950 flex items-center gap-1.5 border-b border-indigo-100 pb-1.5">
              <School className="w-4 h-4 text-indigo-600" />
              Academic Admission & Course Track
            </span>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div>
                <p className="text-[11px] text-slate-400">Class / Program</p>
                <p className="font-bold text-slate-800 mt-0.5">
                  {profile.admissionClass || profile.degreeProgram || 'Not specified'}
                </p>
              </div>

              {profile.degreeProgram && (
                <div>
                  <p className="text-[11px] text-slate-400">Degree</p>
                  <p className="font-bold text-slate-800 mt-0.5">{profile.degreeProgram}</p>
                </div>
              )}

              <div>
                <p className="text-[11px] text-slate-400">Stream / Major Branch</p>
                <p className="font-bold text-slate-800 mt-0.5">{profile.academicStream || 'General'}</p>
              </div>
            </div>
          </div>

          {/* 2. Contact Information */}
          <div className="p-4 border border-slate-200 rounded-2xl bg-white space-y-2.5">
            <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5 border-b border-slate-100 pb-1.5">
              <Mail className="w-4 h-4 text-indigo-600" />
              Student Contact Information
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <p className="text-[11px] text-slate-400">Email Address</p>
                <p className="font-semibold text-slate-800 mt-0.5">{student.email}</p>
              </div>
              <div>
                <p className="text-[11px] text-slate-400">Phone Number</p>
                <p className="font-semibold text-slate-800 mt-0.5">{student.phone || 'Not provided'}</p>
              </div>
            </div>
          </div>

          {/* 3. Marksheets & Academic Certificates */}
          <div className="p-4 border border-slate-200 rounded-2xl bg-white space-y-2.5">
            <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5 border-b border-slate-100 pb-1.5">
              <GraduationCap className="w-4 h-4 text-indigo-600" />
              Marksheets & Certificates
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {/* 10th Marksheet */}
              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase">10th Marksheet</span>
                  <p className="text-xs font-semibold text-slate-800 mt-0.5">
                    {profile.education10thDocUrl ? 'Attached' : 'Not uploaded'}
                  </p>
                </div>
                {profile.education10thDocUrl && (
                  <a
                    href={profile.education10thDocUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-[11px] text-indigo-600 hover:text-indigo-800 font-semibold"
                  >
                    <span>View 10th</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>

              {/* 12th Marksheet */}
              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase">12th Marksheet</span>
                  <p className="text-xs font-semibold text-slate-800 mt-0.5">
                    {profile.education12thDocUrl ? 'Attached' : 'Not uploaded'}
                  </p>
                </div>
                {profile.education12thDocUrl && (
                  <a
                    href={profile.education12thDocUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-[11px] text-indigo-600 hover:text-indigo-800 font-semibold"
                  >
                    <span>View 12th</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>

              {/* No Dues / TC */}
              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase">No Dues / TC</span>
                  <p className="text-xs font-semibold text-slate-800 mt-0.5">
                    {profile.noDuesDocUrl || profile.transferCertificateDocUrl ? 'Attached' : 'Not uploaded'}
                  </p>
                </div>
                {(profile.noDuesDocUrl || profile.transferCertificateDocUrl) && (
                  <a
                    href={profile.noDuesDocUrl || profile.transferCertificateDocUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-[11px] text-indigo-600 hover:text-indigo-800 font-semibold"
                  >
                    <span>View Certificate</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* 4. Parent / Guardian Details (Integrated) */}
          <div className="p-4 border border-slate-200 rounded-2xl bg-white space-y-2.5">
            <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5 border-b border-slate-100 pb-1.5">
              <Users className="w-4 h-4 text-indigo-600" />
              Integrated Parent / Guardian Details
            </span>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-[11px] text-slate-400">Parent / Guardian Name</p>
                <p className="font-semibold text-slate-800 mt-0.5">
                  {profile.parentName || 'Not provided'}{' '}
                  {profile.parentRelation && (
                    <span className="text-slate-400 font-normal">({profile.parentRelation})</span>
                  )}
                </p>
              </div>

              <div>
                <p className="text-[11px] text-slate-400">Parent Phone</p>
                <p className="font-semibold text-slate-800 mt-0.5">{profile.parentPhone || 'Not provided'}</p>
              </div>

              <div>
                <p className="text-[11px] text-slate-400">Parent Email</p>
                <p className="font-semibold text-slate-800 mt-0.5">{profile.parentEmail || 'Not provided'}</p>
              </div>

              <div>
                <p className="text-[11px] text-slate-400">Parent Aadhaar & PAN</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="font-mono text-slate-700 font-medium">
                    {profile.parentAadhaarNumber ? `Aadhaar: ${profile.parentAadhaarNumber}` : ''}
                    {profile.parentPanNumber ? ` | PAN: ${profile.parentPanNumber}` : ''}
                    {!profile.parentAadhaarNumber && !profile.parentPanNumber && 'Not provided'}
                  </span>
                  {profile.parentAadhaarDocUrl && (
                    <a
                      href={profile.parentAadhaarDocUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-indigo-600 hover:underline inline-flex items-center gap-0.5"
                    >
                      <span>Aadhaar Doc</span>
                      <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* 5. Student KYC & Bank Account Details */}
          <div className="p-4 border border-slate-200 rounded-2xl bg-white space-y-2.5">
            <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5 border-b border-slate-100 pb-1.5">
              <Landmark className="w-4 h-4 text-emerald-600" />
              Student KYC & Bank Account Details
            </span>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <p className="text-[11px] text-slate-400">Student Aadhaar</p>
                <p className="font-mono font-semibold text-slate-800 mt-0.5">
                  {profile.aadhaarNumber || 'Not provided'}
                </p>
              </div>

              <div>
                <p className="text-[11px] text-slate-400">Student PAN</p>
                <p className="font-mono font-semibold text-slate-800 mt-0.5 uppercase">
                  {profile.panNumber || 'Not provided'}
                </p>
              </div>

              <div>
                <p className="text-[11px] text-slate-400">Bank Name</p>
                <p className="font-semibold text-slate-800 mt-0.5">{profile.bankName || '-'}</p>
              </div>

              <div>
                <p className="text-[11px] text-slate-400">Account No.</p>
                <p className="font-mono font-semibold text-slate-800 mt-0.5">
                  {profile.accountNumber ? `••••${profile.accountNumber.slice(-4)}` : '-'}
                </p>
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

export default StudentDetailsDialog;

