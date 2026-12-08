import React, { useEffect, useState } from 'react';
import { api } from '../../services/api.js';
import { FeesHeader } from '../../components/fee/FeesHeader.js';
import { FeesTable, type FeeStructureItem, type FeePaymentItem } from '../../views/fee/FeesTable.js';
import { FeeStructureDialog, FeePaymentDialog } from '../../dialogs/fee/FeeDialog.js';

export const FeesPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'structures' | 'payments'>('structures');
  const [structures, setStructures] = useState<FeeStructureItem[]>([]);
  const [payments, setPayments] = useState<FeePaymentItem[]>([]);
  const [batches, setBatches] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [isStructureModalOpen, setIsStructureModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);

  const [structureForm, setStructureForm] = useState({
    title: '',
    batchId: '',
    amount: 15000,
    dueDate: '',
    feeType: 'TUITION',
  });

  const [paymentForm, setPaymentForm] = useState({
    studentId: '',
    feeStructureId: '',
    amountPaid: 15000,
    paymentMethod: 'Cash',
  });

  const [formError, setFormError] = useState<string | null>(null);
  const [formSubmitting, setFormSubmitting] = useState(false);

  useEffect(() => {
    fetchFeesData();
  }, [activeTab]);

  const fetchFeesData = async () => {
    try {
      setLoading(true);
      if (activeTab === 'structures') {
        const res = await api.get('/institute/fees/structures');
        setStructures(res.data.data.feeStructures);
      } else {
        const res = await api.get('/institute/fees/payments');
        setPayments(res.data.data.payments);
      }
    } catch (err) {
      console.error('Error fetching fee data:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadAuxData = async () => {
    try {
      const [bRes, sRes] = await Promise.all([
        api.get('/institute/batches'),
        api.get('/institute/students', { params: { limit: 100 } }),
      ]);
      setBatches(bRes.data.data.batches);
      setStudents(sRes.data.data.members);
    } catch (err) {
      console.error('Error loading auxiliary fee batches/students:', err);
    }
  };

  const handleOpenStructureModal = () => {
    loadAuxData();
    setIsStructureModalOpen(true);
  };

  const handleOpenPaymentModal = async () => {
    await loadAuxData();
    try {
      const res = await api.get('/institute/fees/structures');
      setStructures(res.data.data.feeStructures);
    } catch (err) {
      console.error(err);
    }
    setIsPaymentModalOpen(true);
  };

  const handleCreateStructure = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSubmitting(true);

    try {
      await api.post('/institute/fees/structures', {
        title: structureForm.title,
        batchId: structureForm.batchId || undefined,
        amount: Number(structureForm.amount),
        dueDate: new Date(structureForm.dueDate).toISOString(),
        feeType: structureForm.feeType,
      });
      setIsStructureModalOpen(false);
      setStructureForm({ title: '', batchId: '', amount: 15000, dueDate: '', feeType: 'TUITION' });
      fetchFeesData();
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Failed to create fee structure.');
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSubmitting(true);

    try {
      await api.post('/institute/fees/payments', {
        studentId: paymentForm.studentId,
        feeStructureId: paymentForm.feeStructureId,
        amountPaid: Number(paymentForm.amountPaid),
        paymentMethod: paymentForm.paymentMethod,
      });
      setIsPaymentModalOpen(false);
      setPaymentForm({ studentId: '', feeStructureId: '', amountPaid: 15000, paymentMethod: 'Cash' });
      fetchFeesData();
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Failed to record fee payment.');
    } finally {
      setFormSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Header Component */}
      <FeesHeader
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onOpenStructureModal={handleOpenStructureModal}
        onOpenPaymentModal={handleOpenPaymentModal}
      />

      {/* 2. Table View */}
      <FeesTable
        activeTab={activeTab}
        structures={structures}
        payments={payments}
        loading={loading}
      />

      {/* 3. Modal Dialogs */}
      <FeeStructureDialog
        isOpen={isStructureModalOpen}
        onClose={() => setIsStructureModalOpen(false)}
        batches={batches}
        formData={structureForm}
        onFormDataChange={setStructureForm}
        onSubmit={handleCreateStructure}
        submitting={formSubmitting}
        error={formError}
      />

      <FeePaymentDialog
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        students={students}
        structures={structures}
        formData={paymentForm}
        onFormDataChange={setPaymentForm}
        onSubmit={handleRecordPayment}
        submitting={formSubmitting}
        error={formError}
      />
    </div>
  );
};

export default FeesPage;
