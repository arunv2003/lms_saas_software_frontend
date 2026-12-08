import React, { useEffect, useState } from 'react';
import {
  CreditCard,
  Check,
  Sparkles,
  RefreshCw,
  Plus,
  Edit2,
  Trash2,
  X,
  Layers,
  Database,
  Users,
  BookOpen,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';
import { api } from '../../services/api.js';

interface PlanLimit {
  maxStudents: number;
  maxCourses: number;
  maxStorageGB: number;
}

interface SubscriptionPlanItem {
  _id?: string;
  id?: string;
  name: string;
  slug: string;
  description?: string;
  price?: number;
  priceMonthly: number;
  priceYearly: number;
  features: string[];
  limits?: PlanLimit;
  isActive?: boolean;
  isPopular?: boolean;
  popular?: boolean;
}

export const SuperAdminPlansPage: React.FC = () => {
  const [plans, setPlans] = useState<SubscriptionPlanItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Edit / Create Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    priceMonthly: 1999,
    priceYearly: 19990,
    features: ['Up to 100 Active Students', '10 Courses', 'Email Support'],
    featureInput: '',
    maxStudents: 100,
    maxCourses: 10,
    maxStorageGB: 10,
    isPopular: false,
    isActive: true,
  });

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      setLoading(true);
      const res = await api.get('/super-admin/plans');
      const retrieved = res.data?.data?.plans;
      setPlans(Array.isArray(retrieved) ? retrieved : []);
    } catch (err) {
      console.error('Error fetching plans:', err);
      setPlans([]);
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setEditingPlanId(null);
    setFormData({
      name: '',
      slug: '',
      description: '',
      priceMonthly: 2999,
      priceYearly: 29990,
      features: ['Up to 250 Students', '10 Courses', 'Email Alerts'],
      featureInput: '',
      maxStudents: 250,
      maxCourses: 10,
      maxStorageGB: 10,
      isPopular: false,
      isActive: true,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (plan: SubscriptionPlanItem) => {
    setEditingPlanId(plan._id || plan.id || null);
    setFormData({
      name: plan.name || '',
      slug: plan.slug || '',
      description: plan.description || '',
      priceMonthly: plan.priceMonthly ?? plan.price ?? 0,
      priceYearly: plan.priceYearly ?? (plan.priceMonthly ? plan.priceMonthly * 10 : 0),
      features: plan.features || [],
      featureInput: '',
      maxStudents: plan.limits?.maxStudents ?? 100,
      maxCourses: plan.limits?.maxCourses ?? 10,
      maxStorageGB: plan.limits?.maxStorageGB ?? 10,
      isPopular: !!(plan.isPopular || plan.popular),
      isActive: plan.isActive ?? true,
    });
    setIsModalOpen(true);
  };

  const handleAddFeature = () => {
    if (formData.featureInput.trim()) {
      setFormData((prev) => ({
        ...prev,
        features: [...prev.features, prev.featureInput.trim()],
        featureInput: '',
      }));
    }
  };

  const handleRemoveFeature = (idx: number) => {
    setFormData((prev) => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== idx),
    }));
  };

  const handleSavePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      const payload = {
        name: formData.name.trim(),
        slug: formData.slug.toLowerCase().trim() || formData.name.toLowerCase().replace(/[^a-z0-9]/g, '-'),
        description: formData.description.trim(),
        priceMonthly: Number(formData.priceMonthly),
        priceYearly: Number(formData.priceYearly),
        features: formData.features,
        limits: {
          maxStudents: Number(formData.maxStudents),
          maxCourses: Number(formData.maxCourses),
          maxStorageGB: Number(formData.maxStorageGB),
        },
        isPopular: formData.isPopular,
        isActive: formData.isActive,
      };

      if (editingPlanId) {
        await api.put(`/super-admin/plans/${editingPlanId}`, payload);
        setFeedback({ type: 'success', message: 'Plan updated successfully.' });
      } else {
        await api.post('/super-admin/plans', payload);
        setFeedback({ type: 'success', message: 'New subscription plan created.' });
      }

      setIsModalOpen(false);
      await fetchPlans();
    } catch (err: any) {
      console.error('Failed to save plan:', err);
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Failed to save plan. Please check all fields.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDeletePlan = async (planId?: string) => {
    if (!planId) return;
    if (!window.confirm('Are you sure you want to delete this subscription plan?')) return;
    try {
      await api.delete(`/super-admin/plans/${planId}`);
      setFeedback({ type: 'success', message: 'Plan deleted successfully.' });
      await fetchPlans();
    } catch (err: any) {
      console.error('Failed to delete plan:', err);
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Failed to delete plan.',
      });
    }
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Feedback banner */}
      {feedback && (
        <div
          className={`flex items-center justify-between p-3 rounded-xl text-xs font-semibold ${
            feedback.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-rose-50 text-rose-800 border border-rose-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'success' ? (
              <CheckCircle className="w-4 h-4 text-emerald-600" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button onClick={() => setFeedback(null)} className="p-1 hover:opacity-75">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Plans Unified Card (Card Header + Toolbar + Plans Grid) */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
        {/* Card Header with Title, Count, Billing Switch & Action Buttons */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 font-heading">
              Subscription Plans & SaaS Monetization
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Configure recurring subscription tiers, billing cadences, and feature allocations for tenant institutes.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0 self-start lg:self-auto">
            {/* Billing Cadence Toggle */}
            <div className="flex items-center p-1 rounded-lg bg-slate-100 border border-slate-200/80 text-xs font-semibold text-slate-600">
              <button
                onClick={() => setBillingCycle('monthly')}
                className={`px-2.5 py-1 rounded-md transition cursor-pointer ${
                  billingCycle === 'monthly' ? 'bg-white text-indigo-600 shadow-xs font-bold' : 'hover:text-slate-900'
                }`}
              >
                Monthly
              </button>
              <button
                onClick={() => setBillingCycle('yearly')}
                className={`px-2.5 py-1 rounded-md transition flex items-center gap-1.5 cursor-pointer ${
                  billingCycle === 'yearly' ? 'bg-white text-indigo-600 shadow-xs font-bold' : 'hover:text-slate-900'
                }`}
              >
                <span>Annual</span>
                <span className="px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-extrabold">Save ~17%</span>
              </button>
            </div>

            <button
              onClick={fetchPlans}
              disabled={loading}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200/70 text-slate-700 text-xs font-semibold border border-slate-200/60 shadow-xs transition cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-slate-500 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>

            <button
              onClick={openCreateModal}
              className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-600/20 transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Plan</span>
            </button>
          </div>
        </div>

        {/* Content Area / Plans Grid */}
        <div className="p-4 sm:p-5">
          {loading ? (
            <div className="py-16 text-center">
              <RefreshCw className="w-8 h-8 text-indigo-600 animate-spin mx-auto mb-3" />
              <p className="text-xs text-slate-500 font-medium">Loading subscription plans...</p>
            </div>
          ) : plans.length === 0 ? (
            <div className="py-12 text-center bg-slate-50 rounded-xl border border-slate-200/70 p-6">
              <CreditCard className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="text-sm font-bold text-slate-700">No Subscription Plans Found</h3>
              <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                No active subscription tiers are configured in the database. Click "Add Plan" above to create one.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {plans.map((plan, idx) => {
              const isPop = !!(plan.isPopular || plan.popular);
              const monthlyPrice = Number(plan.priceMonthly ?? plan.price ?? 0);
              const yearlyPrice = Number(plan.priceYearly ?? (monthlyPrice ? monthlyPrice * 10 : 0));
              const currentPrice = billingCycle === 'yearly' ? yearlyPrice : monthlyPrice;

              return (
                <div
                  key={plan._id || plan.id || idx}
                  className={`rounded-xl p-5 sm:p-6 flex flex-col justify-between transition-all duration-300 relative border ${
                    isPop
                      ? 'bg-white border-indigo-500 shadow-xl ring-2 ring-indigo-500/20'
                      : 'bg-white border-slate-200/80 shadow-xs hover:shadow-md'
                  }`}
                >
                  {isPop && (
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-indigo-600 text-white text-[10px] font-bold tracking-wider uppercase shadow-md flex items-center gap-1">
                      <Sparkles className="w-3 h-3" /> Most Popular
                    </div>
                  )}

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <h3 className="text-lg font-bold text-slate-900 font-heading">{plan.name}</h3>
                        {plan.isActive === false && (
                          <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 text-[10px] font-bold border border-amber-200">
                            Inactive
                          </span>
                        )}
                      </div>
                      <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600">
                        <CreditCard className="w-5 h-5" />
                      </div>
                    </div>

                    <p className="text-xs text-slate-500 mb-6 min-h-[32px]">{plan.description || 'Tiered plan for institutions.'}</p>

                    <div className="mb-6 pb-6 border-b border-slate-100">
                      <div className="flex items-baseline gap-1">
                        <span className="text-3xl font-extrabold text-slate-900 font-heading">
                          ₹{currentPrice.toLocaleString('en-IN')}
                        </span>
                        <span className="text-xs text-slate-500">/{billingCycle === 'yearly' ? 'year' : 'month'}</span>
                      </div>
                      {billingCycle === 'yearly' && (
                        <p className="text-[11px] text-emerald-600 font-semibold mt-1">
                          Effective ₹{Math.round(yearlyPrice / 12).toLocaleString('en-IN')}/mo
                        </p>
                      )}
                    </div>

                    {/* Quota Limits Highlights */}
                    {plan.limits && (
                      <div className="grid grid-cols-3 gap-2 mb-6 p-3 rounded-2xl bg-slate-50 border border-slate-100 text-center">
                        <div>
                          <div className="flex justify-center text-indigo-600 mb-1">
                            <Users className="w-3.5 h-3.5" />
                          </div>
                          <div className="text-[11px] font-bold text-slate-900">
                            {plan.limits.maxStudents ? plan.limits.maxStudents.toLocaleString('en-IN') : 'Unlimited'}
                          </div>
                          <div className="text-[9px] text-slate-400 uppercase tracking-wider">Students</div>
                        </div>
                        <div>
                          <div className="flex justify-center text-indigo-600 mb-1">
                            <BookOpen className="w-3.5 h-3.5" />
                          </div>
                          <div className="text-[11px] font-bold text-slate-900">
                            {plan.limits.maxCourses ? plan.limits.maxCourses.toLocaleString('en-IN') : 'Unlimited'}
                          </div>
                          <div className="text-[9px] text-slate-400 uppercase tracking-wider">Courses</div>
                        </div>
                        <div>
                          <div className="flex justify-center text-indigo-600 mb-1">
                            <Database className="w-3.5 h-3.5" />
                          </div>
                          <div className="text-[11px] font-bold text-slate-900">
                            {plan.limits.maxStorageGB ?? 10} GB
                          </div>
                          <div className="text-[9px] text-slate-400 uppercase tracking-wider">Storage</div>
                        </div>
                      </div>
                    )}

                    <div className="space-y-3 mb-8">
                      <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block">Allocated Entitlements:</span>
                      {plan.features?.map((feat: string, fIdx: number) => (
                        <div key={fIdx} className="flex items-center gap-2 text-xs text-slate-600">
                          <div className="w-4 h-4 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
                            <Check className="w-2.5 h-2.5" />
                          </div>
                          <span>{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2 pt-2">
                    <button
                      onClick={() => openEditModal(plan)}
                      className={`w-full py-2.5 rounded-xl text-xs font-bold transition shadow-xs flex items-center justify-center gap-1.5 ${
                        isPop
                          ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/20'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                      }`}
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      <span>Configure Plan</span>
                    </button>

                    {plan._id && (
                      <button
                        onClick={() => handleDeletePlan(plan._id)}
                        className="w-full py-1.5 rounded-lg text-[11px] font-semibold text-rose-600 hover:bg-rose-50 transition flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Delete Tier</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
            </div>
          )}
        </div>
      </div>

      {/* Plan Edit / Create Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-slate-100 my-8">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
              <div>
                <h3 className="text-lg font-bold text-slate-900 font-heading">
                  {editingPlanId ? 'Configure Subscription Plan' : 'Create New Subscription Plan'}
                </h3>
                <p className="text-xs text-slate-500">Define quota allocations, features, and pricing tiers.</p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePlan} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Plan Name <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Starter Academy"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Plan Slug <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    required
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') })}
                    placeholder="e.g. starter-academy"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Description</label>
                <input
                  type="text"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Target audience or purpose"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Monthly Price (₹) <span className="text-red-500">*</span></label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={formData.priceMonthly}
                    onChange={(e) => setFormData({ ...formData, priceMonthly: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Yearly Price (₹) <span className="text-red-500">*</span></label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={formData.priceYearly}
                    onChange={(e) => setFormData({ ...formData, priceYearly: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Limits */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-3">
                <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block">Quota Limits</span>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="text-[11px] text-slate-600 block mb-1">Max Students <span className="text-red-500">*</span></label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={formData.maxStudents}
                      onChange={(e) => setFormData({ ...formData, maxStudents: Number(e.target.value) })}
                      className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-600 block mb-1">Max Courses <span className="text-red-500">*</span></label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={formData.maxCourses}
                      onChange={(e) => setFormData({ ...formData, maxCourses: Number(e.target.value) })}
                      className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-600 block mb-1">Storage (GB) <span className="text-red-500">*</span></label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={formData.maxStorageGB}
                      onChange={(e) => setFormData({ ...formData, maxStorageGB: Number(e.target.value) })}
                      className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white"
                    />
                  </div>
                </div>
              </div>

              {/* Features List */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Features</label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={formData.featureInput}
                    onChange={(e) => setFormData({ ...formData, featureInput: e.target.value })}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddFeature();
                      }
                    }}
                    placeholder="Type feature and press enter or click add"
                    className="flex-1 px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={handleAddFeature}
                    className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition"
                  >
                    Add
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto p-2 rounded-xl bg-slate-50 border border-slate-100">
                  {formData.features.map((feat, fIdx) => (
                    <span
                      key={fIdx}
                      className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 text-[11px]"
                    >
                      <span>{feat}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveFeature(fIdx)}
                        className="text-slate-400 hover:text-rose-500"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                  {formData.features.length === 0 && (
                    <span className="text-slate-400 text-xs italic">No features added yet.</span>
                  )}
                </div>
              </div>

              {/* Options */}
              <div className="flex items-center gap-6 pt-2">
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isPopular}
                    onChange={(e) => setFormData({ ...formData, isPopular: e.target.checked })}
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span>Mark as "Most Popular"</span>
                </label>

                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span>Active for Institute Purchase</span>
                </label>
              </div>

              {/* Submit Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-600/20 transition disabled:opacity-50"
                >
                  {saving && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>{editingPlanId ? 'Save Changes' : 'Create Plan'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

