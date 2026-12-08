import React, { useEffect, useState, useMemo } from 'react';
import { api } from '../../services/api.js';
import { SubjectsHeader } from '../../components/subject/SubjectsHeader.js';
import { SubjectsTable, type SubjectItem } from '../../views/subject/SubjectsTable.js';
import { SubjectDialog, type SubjectFormData } from '../../dialogs/subject/SubjectDialog.js';

const initialFormData: SubjectFormData = {
  name: '',
  code: '',
  department: '',
  description: '',
};

export const SubjectsPage: React.FC = () => {
  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<SubjectItem | null>(null);
  const [formData, setFormData] = useState<SubjectFormData>(initialFormData);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSubmitting, setFormSubmitting] = useState(false);

  useEffect(() => {
    fetchSubjects();
  }, []);

  const fetchSubjects = async () => {
    try {
      setLoading(true);
      const res = await api.get('/institute/subjects');
      setSubjects(res.data?.data?.subjects || res.data?.data || []);
    } catch (err) {
      console.error('Error fetching subjects:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredSubjects = useMemo(() => {
    if (!search.trim()) return subjects;
    const term = search.toLowerCase();
    return subjects.filter(
      (s) =>
        s.name.toLowerCase().includes(term) ||
        s.code.toLowerCase().includes(term) ||
        (s.department && s.department.toLowerCase().includes(term))
    );
  }, [subjects, search]);

  const handleOpenCreateModal = () => {
    setEditingSubject(null);
    setFormData(initialFormData);
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (subject: SubjectItem) => {
    setEditingSubject(subject);
    setFormData({
      name: subject.name || '',
      code: subject.code || '',
      department: subject.department || 'General',
      description: subject.description || '',
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleSaveSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSubmitting(true);

    try {
      const payload = {
        name: formData.name.trim(),
        code: formData.code.toUpperCase().trim(),
        department: formData.department?.trim() || '',
        description: formData.description?.trim() || '',
      };

      if (editingSubject) {
        await api.put(`/institute/subjects/${editingSubject._id}`, payload);
      } else {
        await api.post('/institute/subjects', payload);
      }

      setIsModalOpen(false);
      setEditingSubject(null);
      setFormData(initialFormData);
      fetchSubjects();
    } catch (err: any) {
      setFormError(
        err.response?.data?.message ||
          `Failed to ${editingSubject ? 'update' : 'create'} subject.`
      );
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleDeleteSubject = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this subject?')) return;
    try {
      await api.delete(`/institute/subjects/${id}`);
      fetchSubjects();
    } catch (err) {
      console.error('Error deleting subject:', err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Unified Card Container */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {/* 1. Header Component */}
        <SubjectsHeader
          search={search}
          onSearchChange={setSearch}
          totalSubjects={filteredSubjects.length}
          onOpenCreateModal={handleOpenCreateModal}
        />

        {/* 2. Table / Cards View */}
        <SubjectsTable
          subjects={filteredSubjects}
          loading={loading}
          onEditSubject={handleOpenEditModal}
          onDeleteSubject={handleDeleteSubject}
        />
      </div>

      {/* 3. Modal Dialog */}
      <SubjectDialog
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingSubject(null);
          setFormData(initialFormData);
        }}
        formData={formData}
        onFormDataChange={setFormData}
        onSubmit={handleSaveSubject}
        submitting={formSubmitting}
        error={formError}
        isEdit={Boolean(editingSubject)}
      />
    </div>
  );
};

export default SubjectsPage;

