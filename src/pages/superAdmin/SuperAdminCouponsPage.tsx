import React, { useEffect, useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
  Tag,
  Plus,
  RefreshCw,
  Search,
  CheckCircle2,
  Calendar,
  Copy,
  Check,
  Trash2,
  X,
  AlertCircle,
  Sparkles,
  Filter,
  Clock,
  Edit3,
} from 'lucide-react';
import { api } from '../../services/api.js';
import { TablePagination } from '../../components/common/TablePagination.js';

export interface CouponItem {
  _id: string;
  code: string;
  discountType: 'PERCENTAGE' | 'FLAT';
  discountValue: number;
  maxDiscountAmount?: number;
  minPurchaseAmount?: number;
  validFrom: string;
  validUntil: string;
  usageLimit: number;
  usedCount: number;
  isActive: boolean;
  createdAt: string;
}

export const SuperAdminCouponsPage: React.FC = () => {
  const [coupons, setCoupons] = useState<CouponItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'INACTIVE' | 'EXPIRED'>('ALL');
  const [typeFilter, setTypeFilter] = useState<'ALL' | 'PERCENTAGE' | 'FLAT'>('ALL');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Create Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    code: '',
    discountType: 'PERCENTAGE' as 'PERCENTAGE' | 'FLAT',
    discountValue: 15,
    maxDiscountAmount: 1000,
    minPurchaseAmount: 1999,
    validUntilDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    usageLimit: 100,
  });

  // Edit Modal State
  const [editingCoupon, setEditingCoupon] = useState<CouponItem | null>(null);
  const [editFormData, setEditFormData] = useState({
    code: '',
    discountType: 'PERCENTAGE' as 'PERCENTAGE' | 'FLAT',
    discountValue: 15,
    maxDiscountAmount: 1000,
    minPurchaseAmount: 1999,
    validUntilDate: '',
    usageLimit: 100,
  });
  const [submittingEdit, setSubmittingEdit] = useState(false);

  const fetchCoupons = async () => {
    try {
      setRefreshing(true);
      const res = await api.get('/super-admin/coupons', {
        params: {
          page,
          limit,
          search: searchQuery.trim() || undefined,
          status: statusFilter === 'ALL' ? undefined : statusFilter,
          discountType: typeFilter === 'ALL' ? undefined : typeFilter,
        },
      });
      const retrieved = res.data?.data?.coupons;
      setCoupons(Array.isArray(retrieved) ? retrieved : []);
      if (res.data?.data?.pagination) {
        setTotalPages(res.data.data.pagination.totalPages || 1);
        setTotalCount(res.data.data.pagination.total || 0);
      } else {
        setTotalCount(Array.isArray(retrieved) ? retrieved.length : 0);
        setTotalPages(1);
      }
    } catch (err: any) {
      console.error('Error fetching coupons:', err);
      setCoupons([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, [page, limit, searchQuery, statusFilter, typeFilter]);

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleToggleStatus = async (couponId: string) => {
    try {
      const res = await api.patch(`/super-admin/coupons/${couponId}/toggle`);
      const updated = res.data?.data?.coupon;
      if (updated) {
        setCoupons((prev) => prev.map((c) => (c._id === updated._id ? updated : c)));
      } else {
        await fetchCoupons();
      }
      setFeedback({ type: 'success', message: 'Coupon status updated successfully.' });
      setTimeout(() => setFeedback(null), 3000);
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Failed to update coupon status.',
      });
    }
  };

  const handleDeleteCoupon = async (couponId: string, code: string) => {
    if (!window.confirm(`Are you sure you want to permanently delete coupon "${code}"?`)) return;
    try {
      await api.delete(`/super-admin/coupons/${couponId}`);
      setCoupons((prev) => prev.filter((c) => c._id !== couponId));
      setFeedback({ type: 'success', message: `Coupon "${code}" deleted successfully.` });
      setTimeout(() => setFeedback(null), 3000);
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Failed to delete coupon.',
      });
    }
  };

  const handleOpenEditCoupon = (c: CouponItem) => {
    setEditingCoupon(c);
    setEditFormData({
      code: c.code,
      discountType: c.discountType,
      discountValue: c.discountValue,
      maxDiscountAmount: c.maxDiscountAmount || 0,
      minPurchaseAmount: c.minPurchaseAmount || 0,
      validUntilDate: c.validUntil ? new Date(c.validUntil).toISOString().split('T')[0] : '',
      usageLimit: c.usageLimit || 100,
    });
  };

  const handleSaveEditCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCoupon) return;
    try {
      setSubmittingEdit(true);
      await api.put(`/super-admin/coupons/${editingCoupon._id}`, {
        code: editFormData.code.toUpperCase().trim(),
        discountType: editFormData.discountType,
        discountValue: Number(editFormData.discountValue),
        maxDiscountAmount:
          editFormData.discountType === 'PERCENTAGE' ? Number(editFormData.maxDiscountAmount) : undefined,
        minPurchaseAmount: Number(editFormData.minPurchaseAmount) || 0,
        validUntil: new Date(editFormData.validUntilDate).toISOString(),
        usageLimit: Number(editFormData.usageLimit) || 1,
      });
      setFeedback({ type: 'success', message: `Coupon "${editFormData.code}" updated successfully.` });
      setEditingCoupon(null);
      await fetchCoupons();
      setTimeout(() => setFeedback(null), 3500);
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Failed to update coupon.',
      });
    } finally {
      setSubmittingEdit(false);
    }
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const cleanCode = formData.code.toUpperCase().trim().replace(/[^A-Z0-9_-]/g, '');
      if (!cleanCode) {
        setFeedback({ type: 'error', message: 'Please provide a valid coupon code.' });
        return;
      }

      // Convert date to full ISO string
      const validUntilISO = new Date(`${formData.validUntilDate}T23:59:59.000Z`).toISOString();

      const payload = {
        code: cleanCode,
        discountType: formData.discountType,
        discountValue: Number(formData.discountValue),
        maxDiscountAmount:
          formData.discountType === 'PERCENTAGE' && formData.maxDiscountAmount
            ? Number(formData.maxDiscountAmount)
            : undefined,
        minPurchaseAmount: Number(formData.minPurchaseAmount) || 0,
        validUntil: validUntilISO,
        usageLimit: Number(formData.usageLimit) || 100,
      };

      await api.post('/super-admin/coupons', payload);
      setFeedback({ type: 'success', message: `Promotional coupon "${cleanCode}" created successfully!` });
      setIsModalOpen(false);
      setFormData({
        code: '',
        discountType: 'PERCENTAGE',
        discountValue: 15,
        maxDiscountAmount: 1000,
        minPurchaseAmount: 1999,
        validUntilDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        usageLimit: 100,
      });
      await fetchCoupons();
      setTimeout(() => setFeedback(null), 4000);
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Failed to create coupon. Code might already exist.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  // Aggregate Metrics (from current page / backend data)
  const activeCount = coupons.filter((c) => c.isActive && new Date(c.validUntil) >= new Date()).length;
  const totalRedemptions = coupons.reduce((sum, c) => sum + (c.usedCount || 0), 0);
  const expiredCount = coupons.filter((c) => new Date(c.validUntil) < new Date()).length;

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Alert Notifications */}
      {feedback && (
        <div
          className={`flex items-center justify-between p-4 rounded-2xl text-xs font-semibold ${
            feedback.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-rose-50 text-rose-800 border border-rose-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button onClick={() => setFeedback(null)} className="p-1 hover:opacity-75 cursor-pointer">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Metric / KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all group flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Coupons</span>
            <div className="text-base sm:text-lg font-bold text-slate-900 font-heading leading-tight group-hover:text-indigo-600 transition">
              {coupons.length}
            </div>
            <p className="text-[10px] text-slate-400">All registered promo codes</p>
          </div>
          <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600 transition-transform group-hover:scale-110 shrink-0">
            <Tag className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all group flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Active Codes</span>
            <div className="text-base sm:text-lg font-bold text-emerald-600 font-heading leading-tight">
              {activeCount}
            </div>
            <p className="text-[10px] text-emerald-600 font-semibold">Available for checkout</p>
          </div>
          <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600 transition-transform group-hover:scale-110 shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all group flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Redemptions</span>
            <div className="text-base sm:text-lg font-bold text-purple-600 font-heading leading-tight">
              {totalRedemptions}
            </div>
            <p className="text-[10px] text-purple-600 font-semibold">Orders discounted</p>
          </div>
          <div className="p-2.5 rounded-xl bg-purple-50 text-purple-600 transition-transform group-hover:scale-110 shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all group flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Expired / Closed</span>
            <div className="text-base sm:text-lg font-bold text-slate-400 font-heading leading-tight">
              {expiredCount}
            </div>
            <p className="text-[10px] text-slate-400">Validity period ended</p>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-100 text-slate-500 transition-transform group-hover:scale-110 shrink-0">
            <Clock className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Coupons Unified Card (Card Header + Filters Toolbar + Table View) */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
        {/* Card Header with Title, Count & Action */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 font-heading">
              Promotions & Discount Coupons
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Manage promotional promo codes, percentage/flat deductions, purchase thresholds, and coupon redemptions.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 self-start sm:self-auto">
            <button
              onClick={fetchCoupons}
              disabled={refreshing}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200/70 text-slate-700 text-xs font-semibold border border-slate-200/60 shadow-xs transition cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-slate-500 ${refreshing ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-600/20 transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create Coupon</span>
            </button>
          </div>
        </div>

        {/* Filters Toolbar */}
        <div className="p-3.5 sm:p-4 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-slate-50/40">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search coupon by code (e.g. FESTIVAL20)..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden focus:border-indigo-500 focus:bg-white transition shadow-2xs"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-slate-500 flex items-center gap-1 font-semibold">
                <Filter className="w-3.5 h-3.5" /> Status:
              </span>
              <div className="flex items-center bg-slate-200/60 p-1 rounded-xl">
                {(['ALL', 'ACTIVE', 'INACTIVE', 'EXPIRED'] as const).map((st) => (
                  <button
                    key={st}
                    onClick={() => {
                      setStatusFilter(st);
                      setPage(1);
                    }}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                      statusFilter === st ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    {st === 'ALL' ? 'All' : st.charAt(0) + st.slice(1).toLowerCase()}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-xs text-slate-500 font-semibold">Type:</span>
              <div className="flex items-center bg-slate-200/60 p-1 rounded-xl">
                {(['ALL', 'PERCENTAGE', 'FLAT'] as const).map((tp) => (
                  <button
                    key={tp}
                    onClick={() => {
                      setTypeFilter(tp);
                      setPage(1);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                      typeFilter === tp ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    {tp === 'ALL' ? 'All' : tp === 'PERCENTAGE' ? 'Percentage' : 'Flat'}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Table View */}
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left border-collapse text-xs whitespace-nowrap min-w-full">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-2.5 px-4 sm:px-5 whitespace-nowrap">Coupon Code</th>
                <th className="py-2.5 px-4 sm:px-5 whitespace-nowrap">Discount Offer</th>
                <th className="py-2.5 px-4 sm:px-5 whitespace-nowrap">Order Requirement</th>
                <th className="py-2.5 px-4 sm:px-5 whitespace-nowrap">Redemption Quota</th>
                <th className="py-2.5 px-4 sm:px-5 whitespace-nowrap">Validity Period</th>
                <th className="py-2.5 px-4 sm:px-5 whitespace-nowrap">Status</th>
                <th className="py-2.5 px-4 sm:px-5 text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center whitespace-nowrap">
                    <RefreshCw className="w-7 h-7 text-indigo-600 animate-spin mx-auto mb-2" />
                    <p className="text-xs text-slate-400">Loading coupons directory...</p>
                  </td>
                </tr>
              ) : coupons.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center whitespace-nowrap">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-3">
                      <Tag className="w-6 h-6" />
                    </div>
                    <h3 className="text-sm font-bold text-slate-800 font-heading">No Coupons Found</h3>
                    <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                      No discount promo codes match your active search and filter criteria. Click "Create Coupon" to launch a new promotional code.
                    </p>
                  </td>
                </tr>
              ) : (
                coupons.map((coupon) => {
                  const isExpired = new Date(coupon.validUntil) < new Date();
                  const usagePercent = Math.min(
                    100,
                    Math.round(((coupon.usedCount || 0) / (coupon.usageLimit || 1)) * 100)
                  );

                  return (
                    <tr key={coupon._id} className="hover:bg-slate-50/80 transition">
                      {/* Code */}
                      <td className="py-3 px-4 sm:px-5 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-xs bg-indigo-50/80 border border-indigo-200/80 text-indigo-700 px-2 py-0.5 rounded-md inline-flex items-center gap-1.5 shadow-2xs">
                            {coupon.code}
                          </span>
                          <button
                            onClick={() => handleCopyCode(coupon.code)}
                            className="p-1 rounded-md text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition cursor-pointer"
                            title="Copy code"
                          >
                            {copiedCode === coupon.code ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                        <span className="text-[10px] text-slate-400 mt-0.5 block">
                          Created {new Date(coupon.createdAt).toLocaleDateString()}
                        </span>
                      </td>

                      {/* Discount Value */}
                      <td className="py-3 px-4 sm:px-5 whitespace-nowrap">
                        <div className="font-bold text-slate-900 text-sm">
                          {coupon.discountType === 'PERCENTAGE'
                            ? `${coupon.discountValue}% OFF`
                            : `₹${coupon.discountValue.toLocaleString('en-IN')} Flat`}
                        </div>
                        {coupon.discountType === 'PERCENTAGE' && coupon.maxDiscountAmount ? (
                          <span className="text-[10px] text-slate-500 block">
                            Cap: ₹{coupon.maxDiscountAmount.toLocaleString('en-IN')}
                          </span>
                        ) : (
                          <span className="text-[10px] text-slate-400 block">
                            {coupon.discountType === 'PERCENTAGE' ? 'No max cap' : 'Flat deduction'}
                          </span>
                        )}
                      </td>

                      {/* Criteria */}
                      <td className="py-3 px-4 sm:px-5 whitespace-nowrap">
                        {coupon.minPurchaseAmount && coupon.minPurchaseAmount > 0 ? (
                          <span className="font-semibold text-slate-700">
                            Min. ₹{coupon.minPurchaseAmount.toLocaleString('en-IN')}
                          </span>
                        ) : (
                          <span className="text-slate-400">No minimum</span>
                        )}
                      </td>

                      {/* Usage */}
                      <td className="py-3 px-4 sm:px-5 whitespace-nowrap">
                        <div className="w-32">
                          <div className="flex items-center justify-between text-[11px] mb-1">
                            <span className="font-bold text-slate-800">
                              {coupon.usedCount || 0} / {coupon.usageLimit}
                            </span>
                            <span className="text-slate-400 font-semibold">{usagePercent}%</span>
                          </div>
                          <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                            <div
                              className="bg-indigo-600 h-1.5 rounded-full transition-all duration-300"
                              style={{ width: `${usagePercent}%` }}
                            />
                          </div>
                        </div>
                      </td>

                      {/* Validity */}
                      <td className="py-3 px-4 sm:px-5 whitespace-nowrap">
                        <div className="flex items-center gap-1.5 text-slate-700 font-medium">
                          <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className={isExpired ? 'text-rose-600 line-through' : 'text-slate-700'}>
                            {new Date(coupon.validUntil).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </span>
                        </div>
                        {isExpired && (
                          <span className="text-[10px] text-rose-500 font-bold block mt-0.5">
                            Validity Ended
                          </span>
                        )}
                      </td>

                      {/* Status Badge */}
                      <td className="py-3 px-4 sm:px-5 whitespace-nowrap">
                        {isExpired ? (
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                            Expired
                          </span>
                        ) : coupon.isActive ? (
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            Active
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
                            Inactive
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 sm:px-5 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleToggleStatus(coupon._id)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                              coupon.isActive
                                ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                                : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200'
                            }`}
                          >
                            {coupon.isActive ? 'Deactivate' : 'Activate'}
                          </button>
                          <button
                            onClick={() => handleOpenEditCoupon(coupon)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition cursor-pointer"
                            title="Edit Coupon"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteCoupon(coupon._id, coupon.code)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                            title="Delete Coupon"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Table Pagination */}
        <TablePagination
          currentPage={page}
          totalPages={totalPages}
          totalCount={totalCount}
          limit={limit}
          onPageChange={(p) => setPage(p)}
          onLimitChange={(l) => {
            setLimit(l);
            setPage(1);
          }}
          itemName="coupons"
          isLoading={loading}
        />
      </div>

      {/* Edit Coupon Modal */}
      {editingCoupon && createPortal(
        <div className="fixed inset-0 z-[9999] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-100 my-auto max-h-[90vh] flex flex-col overflow-hidden animate-scaleUp">
            {/* Modal Header */}
            <div className="p-6 pb-4 border-b border-slate-100 shrink-0 flex items-center justify-between bg-white">
              <div>
                <h3 className="text-lg font-bold text-slate-900 font-heading">Edit Promotional Coupon</h3>
                <p className="text-xs text-slate-500">Modify discount percentages, usage limits or validity.</p>
              </div>
              <button
                onClick={() => setEditingCoupon(null)}
                className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Form Body */}
            <form id="edit-coupon-form" onSubmit={handleSaveEditCoupon} className="p-6 py-4 overflow-y-auto flex-1 space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Coupon Code <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  required
                  value={editFormData.code}
                  onChange={(e) =>
                    setEditFormData({
                      ...editFormData,
                      code: e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, ''),
                    })
                  }
                  className="w-full px-3 py-2 text-xs font-mono font-bold tracking-wider rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 uppercase transition"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Discount Type <span className="text-red-500">*</span></label>
                  <select
                    value={editFormData.discountType}
                    onChange={(e) =>
                      setEditFormData({
                        ...editFormData,
                        discountType: e.target.value as any,
                      })
                    }
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-hidden focus:border-indigo-500 cursor-pointer"
                  >
                    <option value="PERCENTAGE">Percentage (%)</option>
                    <option value="FLAT">Flat Amount (₹)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    {editFormData.discountType === 'PERCENTAGE' ? 'Discount Value (%)' : 'Flat Discount (₹)'} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={editFormData.discountType === 'PERCENTAGE' ? 100 : 100000}
                    required
                    value={editFormData.discountValue}
                    onChange={(e) =>
                      setEditFormData({ ...editFormData, discountValue: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 text-xs font-bold rounded-xl border border-slate-200 focus:outline-hidden focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Min Purchase (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={editFormData.minPurchaseAmount}
                    onChange={(e) =>
                      setEditFormData({ ...editFormData, minPurchaseAmount: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:border-indigo-500"
                  />
                </div>

                {editFormData.discountType === 'PERCENTAGE' ? (
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Max Cap (₹)</label>
                    <input
                      type="number"
                      min={0}
                      value={editFormData.maxDiscountAmount}
                      onChange={(e) =>
                        setEditFormData({ ...editFormData, maxDiscountAmount: Number(e.target.value) })
                      }
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:border-indigo-500"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Max Cap</label>
                    <input
                      disabled
                      value="N/A (Flat Amount)"
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 text-slate-400"
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Usage Quota (Max) <span className="text-red-500">*</span></label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={editFormData.usageLimit}
                    onChange={(e) =>
                      setEditFormData({ ...editFormData, usageLimit: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Expiry Date <span className="text-red-500">*</span></label>
                  <input
                    type="date"
                    required
                    value={editFormData.validUntilDate}
                    onChange={(e) =>
                      setEditFormData({ ...editFormData, validUntilDate: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-hidden focus:border-indigo-500"
                  />
                </div>
              </div>
            </form>

            {/* Pinned Modal Footer */}
            <div className="p-6 pt-4 border-t border-slate-100 shrink-0 flex items-center justify-end gap-3 bg-white">
              <button
                type="button"
                onClick={() => setEditingCoupon(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="edit-coupon-form"
                disabled={submittingEdit}
                className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition cursor-pointer disabled:opacity-50"
              >
                {submittingEdit ? 'Saving...' : 'Save Coupon'}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Create Coupon Modal */}
      {isModalOpen && createPortal(
        <div className="fixed inset-0 z-[9999] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-100 my-auto max-h-[90vh] flex flex-col overflow-hidden animate-scaleUp">
            {/* Modal Header */}
            <div className="p-6 pb-4 border-b border-slate-100 shrink-0 flex items-center justify-between bg-white">
              <div>
                <h3 className="text-lg font-bold text-slate-900 font-heading">Create Promotional Coupon</h3>
                <p className="text-xs text-slate-500">Configure new discount code for institute plans or student courses.</p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Form Body */}
            <form id="create-coupon-form" onSubmit={handleCreateCoupon} className="p-6 py-4 overflow-y-auto flex-1 space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Coupon Code <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  required
                  placeholder="e.g. WELCOME20, FESTIVAL50"
                  value={formData.code}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      code: e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, ''),
                    })
                  }
                  className="w-full px-3 py-2 text-xs font-mono font-bold tracking-wider rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 uppercase transition"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Discount Type <span className="text-red-500">*</span></label>
                  <select
                    value={formData.discountType}
                    onChange={(e) => setFormData({ ...formData, discountType: e.target.value as any })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:border-indigo-500 bg-white transition"
                  >
                    <option value="PERCENTAGE">Percentage (%)</option>
                    <option value="FLAT">Flat Amount (₹)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    {formData.discountType === 'PERCENTAGE' ? 'Discount Percentage (%)' : 'Flat Discount (₹)'} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    max={formData.discountType === 'PERCENTAGE' ? 100 : 100000}
                    required
                    value={formData.discountValue}
                    onChange={(e) => setFormData({ ...formData, discountValue: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:border-indigo-500 transition"
                  />
                </div>
              </div>

              {formData.discountType === 'PERCENTAGE' && (
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Maximum Discount Cap (₹)</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="e.g. 1000 (optional maximum limit)"
                    value={formData.maxDiscountAmount}
                    onChange={(e) => setFormData({ ...formData, maxDiscountAmount: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:border-indigo-500 transition"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Minimum Order Amount (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.minPurchaseAmount}
                    onChange={(e) => setFormData({ ...formData, minPurchaseAmount: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:border-indigo-500 transition"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Usage Limit (Redemptions) <span className="text-red-500">*</span></label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={formData.usageLimit}
                    onChange={(e) => setFormData({ ...formData, usageLimit: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:border-indigo-500 transition"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Expiration Date <span className="text-red-500">*</span></label>
                <input
                  type="date"
                  required
                  min={new Date().toISOString().split('T')[0]}
                  value={formData.validUntilDate}
                  onChange={(e) => setFormData({ ...formData, validUntilDate: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:border-indigo-500 bg-white transition"
                />
              </div>
            </form>

            {/* Pinned Modal Footer */}
            <div className="p-6 pt-4 border-t border-slate-100 shrink-0 flex items-center justify-end gap-3 bg-white">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="create-coupon-form"
                disabled={submitting}
                className="flex items-center gap-2 px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-600/20 transition disabled:opacity-50 cursor-pointer"
              >
                {submitting && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                <span>Create Coupon</span>
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};
