import React, { useEffect, useState } from 'react';
import { api } from '../../services/api.js';
import { TeachersHeader } from '../../components/teacher/TeachersHeader.js';
import { TeachersTable, type TeacherItem } from '../../views/teacher/TeachersTable.js';
import { TeacherDialog, type TeacherFormData } from '../../dialogs/teacher/TeacherDialog.js';

const initialFormData: TeacherFormData = {
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  phone: '',
  role: 'TEACHER',
  roleId: '',
  subject: '',
  salary: '',
  education: '',
  degreeUrl: '',
  degreeFileName: '',
  education10th: '',
  education10thDocUrl: '',
  education12th: '',
  education12thDocUrl: '',
  graduation: '',
  graduationDocUrl: '',
  postGraduation: '',
  postGraduationDocUrl: '',
  aadhaarNumber: '',
  aadhaarDocUrl: '',
  panNumber: '',
  panDocUrl: '',
  bankName: '',
  accountNumber: '',
  ifscCode: '',
  accountHolderName: '',
};

export const TeachersPage: React.FC = () => {
  const [teachers, setTeachers] = useState<TeacherItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<TeacherItem | null>(null);
  const [formData, setFormData] = useState<TeacherFormData>(initialFormData);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSubmitting, setFormSubmitting] = useState(false);

  useEffect(() => {
    fetchTeachers();
  }, [search]);

  const fetchTeachers = async () => {
    try {
      setLoading(true);
      const res = await api.get('/institute/teachers', { params: { search } });
      setTeachers(res.data.data.members);
    } catch (err) {
      console.error('Error fetching teachers:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreateModal = () => {
    setEditingTeacher(null);
    setFormData(initialFormData);
    setFormError(null);
    setIsAddModalOpen(true);
  };

  const handleOpenEditModal = (teacher: TeacherItem) => {
    setEditingTeacher(teacher);
    setFormError(null);
    const p = teacher.profile || {};
    setFormData({
      firstName: teacher.firstName || '',
      lastName: teacher.lastName || '',
      email: teacher.email || '',
      password: '', // Blank by default when editing so existing password is kept
      phone: teacher.phone || '',
      role: (teacher as any).role || 'TEACHER',
      roleId:
        typeof (teacher as any).roleId === 'object'
          ? (teacher as any).roleId?._id
          : (teacher as any).roleId || '',
      subject: p.subject || '',
      salary: p.salary !== undefined && p.salary !== null ? String(p.salary) : '',
      education: p.education || '',
      degreeUrl: p.degreeUrl || '',
      degreeFileName: p.degreeFileName || '',
      education10th: p.education10th || '',
      education10thDocUrl: p.education10thDocUrl || '',
      education12th: p.education12th || '',
      education12thDocUrl: p.education12thDocUrl || '',
      graduation: p.graduation || '',
      graduationDocUrl: p.graduationDocUrl || '',
      postGraduation: p.postGraduation || '',
      postGraduationDocUrl: p.postGraduationDocUrl || '',
      aadhaarNumber: p.aadhaarNumber || '',
      aadhaarDocUrl: p.aadhaarDocUrl || '',
      panNumber: p.panNumber || '',
      panDocUrl: p.panDocUrl || '',
      bankName: p.bankName || '',
      accountNumber: p.accountNumber || '',
      ifscCode: p.ifscCode || '',
      accountHolderName: p.accountHolderName || '',
    });
    setIsAddModalOpen(true);
  };

  const handleSaveTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSubmitting(true);

    try {
      const payload: any = {
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim(),
        phone: formData.phone?.trim() || '',
        role: formData.role || 'TEACHER',
        roleId: formData.roleId || undefined,
        subject: formData.subject?.trim() || undefined,
        salary: formData.salary !== '' && formData.salary !== undefined ? Number(formData.salary) : 0,
        education: formData.education || undefined,
        degreeUrl: formData.degreeUrl || undefined,
        degreeFileName: formData.degreeFileName || undefined,
        education10th: formData.education10th || undefined,
        education10thDocUrl: formData.education10thDocUrl || undefined,
        education12th: formData.education12th || undefined,
        education12thDocUrl: formData.education12thDocUrl || undefined,
        graduation: formData.graduation || undefined,
        graduationDocUrl: formData.graduationDocUrl || undefined,
        postGraduation: formData.postGraduation || undefined,
        postGraduationDocUrl: formData.postGraduationDocUrl || undefined,
        aadhaarNumber: formData.aadhaarNumber || undefined,
        aadhaarDocUrl: formData.aadhaarDocUrl || undefined,
        panNumber: formData.panNumber || undefined,
        panDocUrl: formData.panDocUrl || undefined,
        bankName: formData.bankName || undefined,
        accountNumber: formData.accountNumber || undefined,
        ifscCode: formData.ifscCode || undefined,
        accountHolderName: formData.accountHolderName || undefined,
      };

      if (formData.password?.trim()) {
        payload.password = formData.password.trim();
      }

      if (editingTeacher) {
        await api.put(`/institute/members/${editingTeacher._id}`, payload);
      } else {
        await api.post('/auth/register-user', payload);
      }

      setIsAddModalOpen(false);
      setEditingTeacher(null);
      setFormData(initialFormData);
      fetchTeachers();
    } catch (err: any) {
      setFormError(
        err.response?.data?.message ||
          `Failed to ${editingTeacher ? 'update' : 'create'} teacher account.`
      );
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleDeleteTeacher = async (id: string) => {
    if (!window.confirm('Are you sure you want to remove this teacher?')) return;
    try {
      await api.delete(`/institute/members/${id}`);
      fetchTeachers();
    } catch (err) {
      console.error('Error deleting teacher:', err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Unified Card Container */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {/* 1. Header Component */}
        <TeachersHeader
          search={search}
          onSearchChange={setSearch}
          onOpenCreateModal={handleOpenCreateModal}
          totalTeachers={teachers.length}
        />

        {/* 2. Table / List View */}
        <TeachersTable
          teachers={teachers}
          loading={loading}
          onDeleteTeacher={handleDeleteTeacher}
          onEditTeacher={handleOpenEditModal}
        />
      </div>

      {/* 3. Modal Dialog */}
      <TeacherDialog
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingTeacher(null);
          setFormData(initialFormData);
        }}
        formData={formData}
        onFormDataChange={setFormData}
        onSubmit={handleSaveTeacher}
        submitting={formSubmitting}
        error={formError}
        isEdit={Boolean(editingTeacher)}
      />
    </div>
  );
};

export default TeachersPage;