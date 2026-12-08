import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Mail, Phone, Trash2, Eye, School, GraduationCap, Edit2 } from 'lucide-react';
import { StudentDetailsDialog } from '../../dialogs/student/StudentDetailsDialog.js';

export interface StudentItem {
  _id: string;
  studentId?: any;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  avatarUrl?: string;
  status: string;
  createdAt: string;
  profile?: {
    admissionClass?: string;
    degreeProgram?: string;
    academicStream?: string;
    education10thMarks?: string;
    education10thDocUrl?: string;
    education12thMarks?: string;
    education12thDocUrl?: string;
    noDuesDocUrl?: string;
    transferCertificateDocUrl?: string;
    aadhaarNumber?: string;
    aadhaarDocUrl?: string;
    panNumber?: string;
    panDocUrl?: string;
    parentName?: string;
    parentRelation?: string;
    parentPhone?: string;
    parentEmail?: string;
    parentAadhaarNumber?: string;
    parentAadhaarDocUrl?: string;
    parentPanNumber?: string;
    parentPanDocUrl?: string;
    bankName?: string;
    accountHolderName?: string;
    accountNumber?: string;
    ifscCode?: string;
    [key: string]: any;
  };
}

export interface StudentsTableProps {
  students: StudentItem[];
  loading: boolean;
  onDeleteStudent: (id: string) => void;
  onEditStudent: (student: StudentItem) => void;
  page: number;
  totalPages: number;
  onPageChange: (newPage: number) => void;
}

export const StudentsTable: React.FC<StudentsTableProps> = ({
  students,
  loading,
  onDeleteStudent,
  onEditStudent,
  page,
  totalPages,
  onPageChange,
}) => {
  const navigate = useNavigate();
  const [selectedStudentForView, setSelectedStudentForView] = useState<StudentItem | null>(null);

  return (
    <div>
      {loading ? (
        <div className="p-12 text-center text-slate-400 text-sm">Loading students directory...</div>
      ) : students.length === 0 ? (
        <div className="py-12 flex flex-col items-center justify-center text-center p-4">
          <Users className="w-12 h-12 text-slate-300 mb-3" />
          <p className="text-base font-semibold text-slate-700">No students found</p>
          <p className="text-xs text-slate-400 mt-1 max-w-sm">
            No student profiles match your search criteria. Add a new student to get started.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/75 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                <th className="py-3 px-4">Student</th>
                <th className="py-3 px-4">Class & Stream</th>
                <th className="py-3 px-4">Contact</th>
                <th className="py-3 px-4">Parent Details</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Enrolled On</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {students.map((student) => {
                const profile = student.profile || {};
                const academicTrack =
                  profile.admissionClass ||
                  profile.degreeProgram ||
                  'Enrolled';

                return (
                  <tr key={student._id} className="hover:bg-slate-50/60 transition">
                    {/* Student Identity */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs uppercase overflow-hidden shrink-0">
                          {student.avatarUrl ? (
                            <img src={student.avatarUrl} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <span>
                              {student.firstName[0]}
                              {student.lastName[0]}
                            </span>
                          )}
                        </div>
                        <div>
                          <button
                            onClick={() => navigate(`/institute/students/${student._id}`)}
                            className="font-semibold text-slate-900 hover:text-indigo-600 transition text-left cursor-pointer block"
                          >
                            {student.firstName} {student.lastName}
                          </button>
                          <p className="text-[11px] text-slate-400 font-mono">
                            ID: {(typeof student.studentId === 'object' && student.studentId?.studentId) || (typeof student.studentId === 'string' && student.studentId) || student._id.slice(-6)}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Class & Stream */}
                    <td className="py-3.5 px-4">
                      <div className="space-y-0.5">
                        <span className="inline-flex items-center gap-1 font-semibold text-slate-800">
                          <School className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                          <span>{academicTrack}</span>
                        </span>
                        {profile.academicStream && (
                          <p className="text-[11px] text-slate-500 truncate max-w-[150px]">
                            {profile.academicStream}
                          </p>
                        )}
                      </div>
                    </td>

                    {/* Contact */}
                    <td className="py-3.5 px-4 space-y-0.5">
                      <div className="flex items-center gap-1.5 text-slate-600">
                        <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate max-w-[140px]">{student.email}</span>
                      </div>
                      {student.phone && (
                        <div className="flex items-center gap-1.5 text-slate-500 text-[11px]">
                          <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                          <span>{student.phone}</span>
                        </div>
                      )}
                    </td>

                    {/* Parent Details */}
                    <td className="py-3.5 px-4">
                      {profile.parentName ? (
                        <div className="space-y-0.5">
                          <p className="font-medium text-slate-800">
                            {profile.parentName}{' '}
                            {profile.parentRelation && (
                              <span className="text-[10px] text-slate-400">({profile.parentRelation})</span>
                            )}
                          </p>
                          {profile.parentPhone && (
                            <p className="text-[11px] text-slate-500 font-mono">{profile.parentPhone}</p>
                          )}
                        </div>
                      ) : (
                        <span className="text-slate-400 italic text-[11px]">No parent info</span>
                      )}
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          student.status === 'ACTIVE'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : student.status === 'PENDING_VERIFICATION'
                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                            : 'bg-red-50 text-red-700 border border-red-200'
                        }`}
                      >
                        {student.status.replace('_', ' ')}
                      </span>
                    </td>

                    {/* Enrolled date */}
                    <td className="py-3.5 px-4 text-slate-500 font-medium">
                      {new Date(student.createdAt).toLocaleDateString()}
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => navigate(`/institute/students/${student._id}`)}
                          className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition cursor-pointer"
                          title="View Full Profile & Results Page"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onEditStudent(student)}
                          className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition cursor-pointer"
                          title="Edit Student"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onDeleteStudent(student._id)}
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                          title="Remove Student"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination Footer */}
      {!loading && totalPages > 1 && (
        <div className="p-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span>
            Page {page} of {totalPages}
          </span>
          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1}
              onClick={() => onPageChange(page - 1)}
              className="px-3 py-1 border border-slate-200 rounded-lg disabled:opacity-40 hover:bg-slate-50 cursor-pointer"
            >
              Previous
            </button>
            <button
              disabled={page >= totalPages}
              onClick={() => onPageChange(page + 1)}
              className="px-3 py-1 border border-slate-200 rounded-lg disabled:opacity-40 hover:bg-slate-50 cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* View Student Details Dialog */}
      <StudentDetailsDialog
        isOpen={Boolean(selectedStudentForView)}
        onClose={() => setSelectedStudentForView(null)}
        student={selectedStudentForView}
        onEdit={(s) => {
          setSelectedStudentForView(null);
          onEditStudent(s);
        }}
      />
    </div>
  );
};

export default StudentsTable;
