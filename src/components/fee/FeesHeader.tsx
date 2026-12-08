import React from 'react';
import { Plus, CreditCard, Building2, GraduationCap } from 'lucide-react';
import { useAppSelector } from '../../store/index.js';

export interface FeesHeaderProps {
  activeTab: 'structures' | 'payments';
  onTabChange: (tab: 'structures' | 'payments') => void;
  onOpenStructureModal: () => void;
  onOpenPaymentModal: () => void;
}

export const FeesHeader: React.FC<FeesHeaderProps> = ({
  activeTab,
  onTabChange,
  onOpenStructureModal,
  onOpenPaymentModal,
}) => {
  const tenant = useAppSelector((state) => state.auth.tenant);
  const isCollege =
    tenant?.academicClassification === 'COLLEGE' ||
    tenant?.instituteType === 'COLLEGE' ||
    tenant?.instituteType === 'UNIVERSITY';

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl font-bold text-slate-900 font-heading">
              {isCollege ? 'Semester Fees & Degree Installments' : 'School Fees & Bus Dues (LKG - 12th)'}
            </h2>
            <span
              className={`text-xs px-2.5 py-0.5 rounded-full font-semibold border ${
                isCollege
                  ? 'bg-amber-50 text-amber-700 border-amber-200'
                  : 'bg-emerald-50 text-emerald-700 border-emerald-200'
              }`}
            >
              {isCollege ? 'Degree Fees' : 'School Dues'}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            {isCollege
              ? 'Configure semester tuition, university exam fees, lab deposits, and print tax receipts.'
              : 'Configure monthly / quarterly tuition fees, bus transport charges, and print fee slips.'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onOpenStructureModal}
            className="flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl text-xs font-semibold shadow-xs transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{isCollege ? 'New Semester Fee Plan' : 'New Fee Structure'}</span>
          </button>
          <button
            onClick={onOpenPaymentModal}
            className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-md shadow-indigo-600/20 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Collect Fee Payment</span>
          </button>
        </div>
      </div>

      <div className="flex gap-2 border-b border-slate-200 pb-1">
        <button
          onClick={() => onTabChange('structures')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition cursor-pointer ${
            activeTab === 'structures'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
          }`}
        >
          Fee Structures
        </button>
        <button
          onClick={() => onTabChange('payments')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition cursor-pointer ${
            activeTab === 'payments'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
          }`}
        >
          Payment Receipts
        </button>
      </div>
    </div>
  );
};

export default FeesHeader;
