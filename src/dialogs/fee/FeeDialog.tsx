import React from 'react';
import { X, AlertCircle } from 'lucide-react';

export interface FeeStructureDialogProps {
  isOpen: boolean;
  onClose: () => void;
  batches: Array<{ _id: string; name: string }>;
  formData: {
    title: string;
    batchId: string;
    amount: number;
    dueDate: string;
    feeType: string;
  };
  onFormDataChange: (data: any) => void;
  onSubmit: (e: React.FormEvent) => void;
  submitting: boolean;
  error: string | null;
}

export const FeeStructureDialog: React.FC<FeeStructureDialogProps> = ({
  isOpen,
  onClose,
  batches,
  formData,
  onFormDataChange,
  onSubmit,
  submitting,
  error,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 border border-slate-200">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <h3 className="font-bold text-slate-900 font-heading">Create Fee Structure</h3>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-3">
          <div>
            <label className="text-xs font-semibold text-slate-700">Fee Title <span className="text-red-500">*</span></label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => onFormDataChange({ ...formData, title: e.target.value })}
              placeholder="e.g. Semester 1 Tuition Fee"
              className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700">Assign to Batch</label>
              <select
                value={formData.batchId}
                onChange={(e) => onFormDataChange({ ...formData, batchId: e.target.value })}
                className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500"
              >
                <option value="">All Batches</option>
                {batches.map((b) => (
                  <option key={b._id} value={b._id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700">Fee Category</label>
              <select
                value={formData.feeType}
                onChange={(e) => onFormDataChange({ ...formData, feeType: e.target.value })}
                className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500"
              >
                <option value="TUITION">Tuition</option>
                <option value="ADMISSION">Admission</option>
                <option value="EXAM">Examination</option>
                <option value="LAB">Lab & Facilities</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700">Amount (INR ₹) <span className="text-red-500">*</span></label>
              <input
                type="number"
                min={0}
                required
                value={formData.amount}
                onChange={(e) => onFormDataChange({ ...formData, amount: Number(e.target.value) })}
                className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700">Payment Due Date <span className="text-red-500">*</span></label>
              <input
                type="date"
                required
                value={formData.dueDate}
                onChange={(e) => onFormDataChange({ ...formData, dueDate: e.target.value })}
                className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-semibold hover:bg-indigo-500 shadow-md shadow-indigo-600/20 disabled:opacity-50 cursor-pointer"
            >
              {submitting ? 'Creating...' : 'Create Structure'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export interface FeePaymentDialogProps {
  isOpen: boolean;
  onClose: () => void;
  students: Array<{ _id: string; firstName: string; lastName: string; email: string }>;
  structures: Array<{ _id: string; title: string; amount: number }>;
  formData: {
    studentId: string;
    feeStructureId: string;
    amountPaid: number;
    paymentMethod: string;
  };
  onFormDataChange: (data: any) => void;
  onSubmit: (e: React.FormEvent) => void;
  submitting: boolean;
  error: string | null;
}

export const FeePaymentDialog: React.FC<FeePaymentDialogProps> = ({
  isOpen,
  onClose,
  students,
  structures,
  formData,
  onFormDataChange,
  onSubmit,
  submitting,
  error,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 border border-slate-200">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <h3 className="font-bold text-slate-900 font-heading">Record Fee Payment</h3>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-3">
          <div>
            <label className="text-xs font-semibold text-slate-700">Select Enrolled Student <span className="text-red-500">*</span></label>
            <select
              required
              value={formData.studentId}
              onChange={(e) => onFormDataChange({ ...formData, studentId: e.target.value })}
              className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500"
            >
              <option value="">-- Choose Student --</option>
              {students.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.firstName} {s.lastName} ({s.email})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">Fee Head / Structure <span className="text-red-500">*</span></label>
            <select
              required
              value={formData.feeStructureId}
              onChange={(e) => onFormDataChange({ ...formData, feeStructureId: e.target.value })}
              className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500"
            >
              <option value="">-- Choose Fee Structure --</option>
              {structures.map((fs) => (
                <option key={fs._id} value={fs._id}>
                  {fs.title} - ₹{fs.amount.toLocaleString('en-IN')}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700">Amount Paid (INR ₹) <span className="text-red-500">*</span></label>
              <input
                type="number"
                min={1}
                required
                value={formData.amountPaid}
                onChange={(e) => onFormDataChange({ ...formData, amountPaid: Number(e.target.value) })}
                className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700">Payment Mode</label>
              <select
                value={formData.paymentMethod}
                onChange={(e) => onFormDataChange({ ...formData, paymentMethod: e.target.value })}
                className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500"
              >
                <option value="Cash">Offline / Cash</option>
                <option value="Bank Transfer">Bank Transfer / NEFT</option>
                <option value="UPI">UPI / QR Code</option>
                <option value="Cheque">Bank Cheque</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-semibold hover:bg-indigo-500 shadow-md shadow-indigo-600/20 disabled:opacity-50 cursor-pointer"
            >
              {submitting ? 'Recording...' : 'Generate Receipt'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FeeStructureDialog;
