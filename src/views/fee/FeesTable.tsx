import React from 'react';
import { CreditCard, Receipt } from 'lucide-react';

export interface FeeStructureItem {
  _id: string;
  title: string;
  batchId?: { name: string };
  amount: number;
  dueDate: string;
  feeType: string;
}

export interface FeePaymentItem {
  _id: string;
  studentId: { firstName: string; lastName: string; email: string };
  feeStructureId: { title: string; amount: number };
  amountPaid: number;
  paymentDate: string;
  paymentMethod: string;
  receiptNumber: string;
}

export interface FeesTableProps {
  activeTab: 'structures' | 'payments';
  structures: FeeStructureItem[];
  payments: FeePaymentItem[];
  loading: boolean;
}

export const FeesTable: React.FC<FeesTableProps> = ({
  activeTab,
  structures,
  payments,
  loading,
}) => {
  if (loading) {
    return (
      <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center text-slate-400 text-sm">
        Loading fee records...
      </div>
    );
  }

  if (activeTab === 'structures') {
    if (structures.length === 0) {
      return (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center flex flex-col items-center">
          <CreditCard className="w-12 h-12 text-slate-300 mb-3" />
          <p className="font-semibold text-slate-700">No fee structures configured</p>
          <p className="text-xs text-slate-400 mt-1">
            Define tuition, admission, or lab fees assigned to academic cohorts.
          </p>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {structures.map((fs) => (
          <div
            key={fs._id}
            className="bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition p-5 space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-full">
                {fs.feeType}
              </span>
              <span className="text-xs font-semibold text-slate-500">
                {fs.batchId?.name || 'All Batches'}
              </span>
            </div>

            <div>
              <h3 className="font-bold text-slate-900 text-base font-heading">{fs.title}</h3>
              <p className="text-lg font-extrabold text-slate-900 mt-1">
                ₹{fs.amount.toLocaleString('en-IN')}
              </p>
            </div>

            <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-500 flex items-center justify-between">
              <span>Due Date:</span>
              <span className="font-medium text-slate-700">
                {new Date(fs.dueDate).toLocaleDateString()}
              </span>
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Payments Tab
  if (payments.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center flex flex-col items-center">
        <Receipt className="w-12 h-12 text-slate-300 mb-3" />
        <p className="font-semibold text-slate-700">No payment transactions recorded</p>
        <p className="text-xs text-slate-400 mt-1">
          Record student tuition deposits or fees to generate official receipts.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/75 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              <th className="py-3 px-4">Receipt #</th>
              <th className="py-3 px-4">Student</th>
              <th className="py-3 px-4">Fee Head</th>
              <th className="py-3 px-4">Paid Amount</th>
              <th className="py-3 px-4">Payment Method</th>
              <th className="py-3 px-4">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {payments.map((p) => (
              <tr key={p._id} className="hover:bg-slate-50/60 transition">
                <td className="py-3.5 px-4 font-mono font-bold text-indigo-600">
                  {p.receiptNumber}
                </td>
                <td className="py-3.5 px-4">
                  <p className="font-semibold text-slate-900">
                    {p.studentId ? `${p.studentId.firstName} ${p.studentId.lastName}` : 'N/A'}
                  </p>
                  <p className="text-[11px] text-slate-400">{p.studentId?.email}</p>
                </td>
                <td className="py-3.5 px-4 text-slate-700 font-medium">
                  {p.feeStructureId?.title || 'Tuition Fee'}
                </td>
                <td className="py-3.5 px-4 font-bold text-slate-900">
                  ₹{p.amountPaid.toLocaleString('en-IN')}
                </td>
                <td className="py-3.5 px-4">
                  <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-medium">
                    {p.paymentMethod}
                  </span>
                </td>
                <td className="py-3.5 px-4 text-slate-500">
                  {new Date(p.paymentDate).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default FeesTable;
