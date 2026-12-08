import React, { useEffect, useState } from 'react';
import { api } from '../../services/api.js';
import { BatchesHeader } from '../../components/batch/BatchesHeader.js';
import { BatchesTable, type BatchItem } from '../../views/batch/BatchesTable.js';
import { BatchDialog, type BatchFormData } from '../../dialogs/batch/BatchDialog.js';

const initialBatchFormData: BatchFormData = {
  name: '',
  code: '',
  courseId: '',
  semester: 1,
  academicYear: '',
  section: 'A',
  startDate: '',
  endDate: '',
  maxStudents: 60,
};

export const BatchesPage: React.FC = () => {
  const [batches, setBatches] = useState<BatchItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [formData, setFormData] = useState<BatchFormData>(initialBatchFormData);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSubmitting, setFormSubmitting] = useState(false);

  useEffect(() => {
    fetchBatches();
  }, []);

  const fetchBatches = async () => {
    try {
      setLoading(true);
      const res = await api.get('/institute/batches');
      setBatches(res.data.data.batches);
    } catch (err) {
      console.error('Error fetching batches:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSubmitting(true);

    try {
      await api.post('/institute/batches', {
        name: formData.name,
        code: formData.code.toUpperCase(),
        courseId: formData.courseId || undefined,
        semester: Number(formData.semester) || 1,
        academicYear: formData.academicYear || undefined,
        section: formData.section || undefined,
        startDate: new Date(formData.startDate).toISOString(),
        endDate: new Date(formData.endDate).toISOString(),
        maxStudents: Number(formData.maxStudents),
      });
      setIsAddModalOpen(false);
      setFormData(initialBatchFormData);
      fetchBatches();
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Failed to create batch.');
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleDeleteBatch = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this batch?')) return;
    try {
      await api.delete(`/institute/batches/${id}`);
      fetchBatches();
    } catch (err) {
      console.error('Error deleting batch:', err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Unified Card Container */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {/* 1. Header Component */}
        <BatchesHeader
          totalBatches={batches.length}
          onOpenCreateModal={() => setIsAddModalOpen(true)}
        />

        {/* 2. Table / List View */}
        <BatchesTable
          batches={batches}
          loading={loading}
          onDeleteBatch={handleDeleteBatch}
        />
      </div>

      {/* 3. Modal Dialog */}
      <BatchDialog
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        formData={formData}
        onFormDataChange={setFormData}
        onSubmit={handleCreateBatch}
        submitting={formSubmitting}
        error={formError}
      />
    </div>
  );
};

export default BatchesPage;
