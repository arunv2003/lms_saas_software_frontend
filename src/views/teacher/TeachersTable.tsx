import React, { useState } from 'react';
import {
  GraduationCap,
  Mail,
  Phone,
  Trash2,
  FileText,
  ExternalLink,
  Eye,
  Edit2,
  ShieldCheck,
  Landmark,
  CreditCard,
  BookOpen,
} from 'lucide-react';
import { TeacherDetailsDialog } from '../../dialogs/teacher/TeacherDetailsDialog.js';
import { useAppSelector } from '../../store/index.js';

export interface TeacherItem {
  _id: string;
  teacherId?: any;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  status: string;
  createdAt: string;
  profile?: {
    bio?: string;
    qualification?: string;
    education?: string;
    subject?: string;
    salary?: number;
    degreeUrl?: string;
    degreeFileName?: string;
    aadhaarNumber?: string;
    aadhaarDocUrl?: string;
    panNumber?: string;
    panDocUrl?: string;
    bankName?: string;
    accountNumber?: string;
    ifscCode?: string;
    accountHolderName?: string;
    education10th?: string;
    education10thDocUrl?: string;
    education12th?: string;
    education12thDocUrl?: string;
    graduation?: string;
    graduationDocUrl?: string;
    postGraduation?: string;
    postGraduationDocUrl?: string;
  };
}

export interface TeachersTableProps {
  teachers: TeacherItem[];
  loading: boolean;
  onDeleteTeacher: (id: string) => void;
  onEditTeacher: (teacher: TeacherItem) => void;
}

export const TeachersTable: React.FC<TeachersTableProps> = ({
  teachers,
  loading,
  onDeleteTeacher,
  onEditTeacher,
}) => {
  const [selectedTeacherForView, setSelectedTeacherForView] = useState<TeacherItem | null>(null);
  const currentUser = useAppSelector((state) => state.auth.user);

  return (
    <div>
      {loading ? (
        <div className="p-12 text-center text-slate-400 text-sm">Loading faculty directory...</div>
      ) : teachers.length === 0 ? (
        <div className="py-12 flex flex-col items-center justify-center text-center p-4">
          <GraduationCap className="w-12 h-12 text-slate-300 mb-3" />
          <p className="text-base font-semibold text-slate-700">No faculty members found</p>
          <p className="text-xs text-slate-400 mt-1 max-w-sm">
            Add instructors to assign them to courses, manage live classes, and publish evaluations.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/75 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                <th className="py-3 px-4">Faculty Member</th>
                <th className="py-3 px-4">Contact</th>
                <th className="py-3 px-4">Subject</th>
                <th className="py-3 px-4">Education & Degrees</th>
                <th className="py-3 px-4">Salary & Bank</th>
                <th className="py-3 px-4">KYC Documents</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Appointed Date</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {teachers.map((teacher) => {
                const profile = teacher.profile || {};
                const primaryDegree =
                  profile.postGraduation ||
                  profile.graduation ||
                  profile.education ||
                  profile.qualification;
                const hasAadhaar = !!(profile.aadhaarNumber || profile.aadhaarDocUrl);
                const hasPan = !!(profile.panNumber || profile.panDocUrl);

                return (
                  <tr key={teacher._id} className="hover:bg-slate-50/60 transition">
                    {/* Faculty Member */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs uppercase shrink-0">
                          {teacher.firstName?.[0] || 'T'}
                          {teacher.lastName?.[0] || ''}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900">
                            {teacher.firstName} {teacher.lastName}
                          </p>
                          <p className="text-[11px] text-slate-400 font-mono">
                            ID: {(typeof teacher.teacherId === 'object' && teacher.teacherId?.teacherId) || (typeof teacher.teacherId === 'string' && teacher.teacherId) || teacher._id.slice(-6)}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Contact */}
                    <td className="py-3.5 px-4 space-y-0.5">
                      <div className="flex items-center gap-1.5 text-slate-600">
                        <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate max-w-[160px]">{teacher.email}</span>
                      </div>
                      {teacher.phone && (
                        <div className="flex items-center gap-1.5 text-slate-500 text-[11px]">
                          <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                          <span>{teacher.phone}</span>
                        </div>
                      )}
                    </td>

                    {/* Teaching Subject */}
                    <td className="py-3.5 px-4">
                      {profile.subject ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200/80">
                          <BookOpen className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                          <span className="truncate max-w-[130px]" title={profile.subject}>
                            {profile.subject}
                          </span>
                        </span>
                      ) : (
                        <span className="text-slate-400 text-[11px] italic">Not assigned</span>
                      )}
                    </td>

                    {/* Education & Degrees */}
                    <td className="py-3.5 px-4">
                      <div className="space-y-1">
                        {primaryDegree ? (
                          <div className="flex items-center gap-1.5 text-slate-800 font-medium">
                            <GraduationCap className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                            <span className="truncate max-w-[160px]" title={primaryDegree}>
                              {primaryDegree}
                            </span>
                          </div>
                        ) : (
                          <span className="text-slate-400 text-[11px]">Not provided</span>
                        )}

                        <div className="flex items-center gap-1 flex-wrap">
                          {profile.postGraduationDocUrl && (
                            <a
                              href={profile.postGraduationDocUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200 px-1.5 py-0.5 rounded transition"
                              title="View Post Graduation Certificate"
                            >
                              <FileText className="w-2.5 h-2.5" />
                              <span>PG Doc</span>
                              <ExternalLink className="w-2 h-2 opacity-70" />
                            </a>
                          )}

                          {(profile.graduationDocUrl || profile.degreeUrl) && (
                            <a
                              href={profile.graduationDocUrl || profile.degreeUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 px-1.5 py-0.5 rounded transition"
                              title="View Graduation Degree"
                            >
                              <FileText className="w-2.5 h-2.5" />
                              <span>Degree</span>
                              <ExternalLink className="w-2 h-2 opacity-70" />
                            </a>
                          )}

                          {profile.education10thDocUrl && (
                            <a
                              href={profile.education10thDocUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-teal-700 bg-teal-50 hover:bg-teal-100 border border-teal-200 px-1.5 py-0.5 rounded transition"
                              title="View 10th Marksheet"
                            >
                              <FileText className="w-2.5 h-2.5" />
                              <span>10th Doc</span>
                              <ExternalLink className="w-2 h-2 opacity-70" />
                            </a>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Salary & Bank */}
                    <td className="py-3.5 px-4 space-y-1">
                      {profile.salary && profile.salary > 0 ? (
                        <div className="font-semibold text-slate-900 flex items-baseline gap-0.5">
                          <span className="text-emerald-700">₹{profile.salary.toLocaleString('en-IN')}</span>
                          <span className="text-[10px] text-slate-400 font-normal">/mo</span>
                        </div>
                      ) : (
                        <span className="text-slate-400 text-xs">—</span>
                      )}

                      {profile.bankName ? (
                        <div className="flex items-center gap-1 text-[10px] text-slate-500" title={`A/C: ${profile.accountNumber || '—'}`}>
                          <Landmark className="w-2.5 h-2.5 text-slate-400" />
                          <span className="truncate max-w-[120px]">{profile.bankName}</span>
                        </div>
                      ) : null}
                    </td>

                    {/* KYC Documents */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {hasAadhaar ? (
                          <span
                            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200"
                            title={profile.aadhaarNumber ? `Aadhaar: ${profile.aadhaarNumber}` : 'Aadhaar Attached'}
                          >
                            <ShieldCheck className="w-3 h-3 text-emerald-600" />
                            <span>Aadhaar</span>
                          </span>
                        ) : (
                          <span className="text-[10px] text-slate-400">No Aadhaar</span>
                        )}

                        {hasPan && (
                          <span
                            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200 uppercase"
                            title={profile.panNumber ? `PAN: ${profile.panNumber}` : 'PAN Attached'}
                          >
                            <CreditCard className="w-3 h-3 text-blue-600" />
                            <span>PAN</span>
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          teacher.status === 'ACTIVE'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        {teacher.status}
                      </span>
                    </td>

                    {/* Appointed Date */}
                    <td className="py-3.5 px-4 text-slate-500 font-medium">
                      {new Date(teacher.createdAt).toLocaleDateString()}
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => setSelectedTeacherForView(teacher)}
                          className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition cursor-pointer"
                          title="View Full Profile & Documents"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onEditTeacher(teacher)}
                          className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition cursor-pointer"
                          title="Edit Faculty Member"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        {currentUser?.id !== teacher._id && (
                          <button
                            onClick={() => onDeleteTeacher(teacher._id)}
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                            title="Remove Faculty"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Teacher Full Profile & Documents Modal */}
      <TeacherDetailsDialog
        isOpen={!!selectedTeacherForView}
        onClose={() => setSelectedTeacherForView(null)}
        teacher={selectedTeacherForView}
      />
    </div>
  );
};

export default TeachersTable;
