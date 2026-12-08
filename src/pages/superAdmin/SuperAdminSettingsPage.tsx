import React, { useEffect, useState } from 'react';
import {
  Settings,
  RefreshCw,
  Save,
  Globe,
  Mail,
  Phone,
  DollarSign,
  ShieldAlert,
  CreditCard,
  CheckCircle2,
  AlertTriangle,
  Server,
  Lock,
  Clock,
  HardDrive,
  X,
} from 'lucide-react';
import { api } from '../../services/api.js';

interface PlatformSettingsData {
  platformName: string;
  supportEmail: string;
  supportPhone?: string;
  currency: string;
  maintenanceMode: boolean;
  defaultTrialDays: number;
  razorpayEnabled: boolean;
  maxFileUploadSizeMB: number;
  updatedAt?: string;
}

export const SuperAdminSettingsPage: React.FC = () => {
  const [settings, setSettings] = useState<PlatformSettingsData>({
    platformName: 'LMS Master SaaS Platform',
    supportEmail: 'support@lmsplatform.com',
    supportPhone: '+91 (11) 4092-8812',
    currency: 'INR',
    maintenanceMode: false,
    defaultTrialDays: 14,
    razorpayEnabled: true,
    maxFileUploadSizeMB: 100,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const res = await api.get('/super-admin/settings');
      const retrieved = res.data?.data?.settings;
      if (retrieved) {
        setSettings({
          platformName: retrieved.platformName || 'LMS Master SaaS Platform',
          supportEmail: retrieved.supportEmail || 'support@lmsplatform.com',
          supportPhone: retrieved.supportPhone || '+91 (11) 4092-8812',
          currency: retrieved.currency || 'INR',
          maintenanceMode: !!retrieved.maintenanceMode,
          defaultTrialDays: retrieved.defaultTrialDays ?? 14,
          razorpayEnabled: retrieved.razorpayEnabled ?? true,
          maxFileUploadSizeMB: retrieved.maxFileUploadSizeMB ?? 100,
          updatedAt: retrieved.updatedAt,
        });
      }
    } catch (err) {
      console.error('Error fetching platform settings:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      setFeedback(null);
      await api.put('/super-admin/settings', settings);
      setFeedback({
        type: 'success',
        message: 'Platform configuration updated and broadcast to all tenant nodes.',
      });
      setTimeout(() => setFeedback(null), 4000);
    } catch (err: any) {
      console.error('Error saving settings:', err);
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Failed to update platform settings.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-5 animate-fadeIn">
      {/* Alert Notifications */}
      {feedback && (
        <div
          className={`flex items-center justify-between p-3.5 sm:p-4 rounded-xl text-xs font-semibold animate-scaleUp ${
            feedback.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-rose-50 text-rose-800 border border-rose-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button onClick={() => setFeedback(null)} className="p-1 hover:opacity-75 cursor-pointer">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Metric / Status KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        <div className="bg-white p-3.5 sm:p-4 rounded-xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all group flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">System Mode</span>
            <div className={`text-base sm:text-lg font-bold font-heading leading-tight ${settings.maintenanceMode ? 'text-amber-600' : 'text-emerald-600'}`}>
              {settings.maintenanceMode ? 'Maintenance' : 'Live Production'}
            </div>
            <p className="text-[10px] text-slate-400">
              {settings.maintenanceMode ? 'Restricted access' : 'All services active'}
            </p>
          </div>
          <div className={`p-2.5 rounded-lg transition-transform group-hover:scale-110 shrink-0 ${
            settings.maintenanceMode ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-600'
          }`}>
            <Server className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-3.5 sm:p-4 rounded-xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all group flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Payment Gateway</span>
            <div className={`text-base sm:text-lg font-bold font-heading leading-tight ${settings.razorpayEnabled ? 'text-emerald-600' : 'text-slate-400'}`}>
              {settings.razorpayEnabled ? 'Online (Razorpay)' : 'Offline / Bypassed'}
            </div>
            <p className="text-[10px] text-slate-400">Master checkout switch</p>
          </div>
          <div className={`p-2.5 rounded-lg transition-transform group-hover:scale-110 shrink-0 ${
            settings.razorpayEnabled ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-100 text-slate-400'
          }`}>
            <CreditCard className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-3.5 sm:p-4 rounded-xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all group flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Trial Window</span>
            <div className="text-base sm:text-lg font-bold text-indigo-600 font-heading leading-tight">
              {settings.defaultTrialDays} Days Free
            </div>
            <p className="text-[10px] text-slate-400">Default tenant onboarding</p>
          </div>
          <div className="p-2.5 rounded-lg bg-purple-50 text-purple-600 transition-transform group-hover:scale-110 shrink-0">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-3.5 sm:p-4 rounded-xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all group flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Max Upload Quota</span>
            <div className="text-base sm:text-lg font-bold text-slate-900 font-heading leading-tight">
              {settings.maxFileUploadSizeMB} MB
            </div>
            <p className="text-[10px] text-slate-400">Single asset media cap</p>
          </div>
          <div className="p-2.5 rounded-lg bg-blue-50 text-blue-600 transition-transform group-hover:scale-110 shrink-0">
            <HardDrive className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Settings Unified Card */}
      <form onSubmit={handleSave} className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
        {/* Card Header with Title & Action */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 font-heading">
              Global Platform Settings
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Control platform brand identity, global currency, free trial policies, payment gateway master switch, and maintenance modes.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 self-start sm:self-auto">
            <button
              type="button"
              onClick={fetchSettings}
              disabled={loading}
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200/70 text-slate-700 text-xs font-semibold border border-slate-200/60 shadow-xs transition cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-slate-500 ${loading ? 'animate-spin' : ''}`} />
              <span>Reset / Sync</span>
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-600/20 transition cursor-pointer disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Broadcasting...' : 'Save Changes'}</span>
            </button>
          </div>
        </div>

        {/* Form Body with Clear Sections */}
        <div className="p-4 sm:p-6 space-y-6 divide-y divide-slate-100">
          {/* Section 1: Brand & Identity */}
          <div className="space-y-5">
            <div>
              <h3 className="text-sm font-bold text-slate-900 font-heading flex items-center gap-2">
                <Globe className="w-4 h-4 text-indigo-600" />
                <span>Platform Identity & Support Helpdesk</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Official platform name and contact endpoints presented to tenant institutes.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Master Platform Name <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  value={settings.platformName}
                  onChange={(e) => setSettings({ ...settings, platformName: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-hidden focus:border-indigo-500 focus:bg-white transition"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Support Desk Email <span className="text-red-500">*</span></label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="email"
                    value={settings.supportEmail}
                    onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
                    className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-hidden focus:border-indigo-500 focus:bg-white transition"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Emergency Helpline Phone</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={settings.supportPhone || ''}
                    onChange={(e) => setSettings({ ...settings, supportPhone: e.target.value })}
                    className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-hidden focus:border-indigo-500 focus:bg-white transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Global Default Currency</label>
                <div className="relative">
                  <DollarSign className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <select
                    value={settings.currency}
                    onChange={(e) => setSettings({ ...settings, currency: e.target.value })}
                    className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-semibold focus:outline-hidden focus:border-indigo-500 focus:bg-white transition"
                  >
                    <option value="INR">INR (₹) - Indian Rupee</option>
                    <option value="USD">USD ($) - US Dollar</option>
                    <option value="EUR">EUR (€) - Euro</option>
                    <option value="GBP">GBP (£) - British Pound</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: SaaS Subscriptions & Quotas */}
          <div className="pt-8 space-y-5">
            <div>
              <h3 className="text-sm font-bold text-slate-900 font-heading flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-emerald-600" />
                <span>SaaS Subscriptions & Tenant Policies</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Configure default free trial duration and single asset media upload caps.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Default Free Trial Duration (Days) <span className="text-red-500">*</span></label>
                <input
                  type="number"
                  min="0"
                  max="90"
                  value={settings.defaultTrialDays}
                  onChange={(e) => setSettings({ ...settings, defaultTrialDays: parseInt(e.target.value, 10) || 0 })}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-hidden focus:border-indigo-500 focus:bg-white transition"
                  required
                />
                <span className="text-[11px] text-slate-400 mt-1 block">New tenant institutes register with this free trial period.</span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Max Single File Upload Size (MB) <span className="text-red-500">*</span></label>
                <input
                  type="number"
                  min="10"
                  max="2048"
                  value={settings.maxFileUploadSizeMB}
                  onChange={(e) => setSettings({ ...settings, maxFileUploadSizeMB: parseInt(e.target.value, 10) || 100 })}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-hidden focus:border-indigo-500 focus:bg-white transition"
                  required
                />
                <span className="text-[11px] text-slate-400 mt-1 block">Applies to course video lectures, student assignment PDFs, and documents.</span>
              </div>
            </div>
          </div>

          {/* Section 3: Gateways & Infrastructure Controls */}
          <div className="pt-8 space-y-5">
            <div>
              <h3 className="text-sm font-bold text-slate-900 font-heading flex items-center gap-2">
                <Server className="w-4 h-4 text-purple-600" />
                <span>Gateways & Infrastructure Switches</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Master toggle controls for live payment gateway checkout and platform-wide maintenance mode.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Razorpay Toggle */}
              <div className="flex items-center justify-between p-3.5 sm:p-4 rounded-xl bg-slate-50 border border-slate-100">
                <div className="space-y-0.5 max-w-xs">
                  <span className="text-xs font-bold text-slate-900 block">Razorpay Payment Gateway Master</span>
                  <p className="text-[11px] text-slate-500">Allow tenant academies and students to complete online settlements.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSettings({ ...settings, razorpayEnabled: !settings.razorpayEnabled })}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer shrink-0 ${
                    settings.razorpayEnabled ? 'bg-emerald-600' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      settings.razorpayEnabled ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {/* Maintenance Mode Toggle */}
              <div className="flex items-center justify-between p-3.5 sm:p-4 rounded-xl bg-amber-50/50 border border-amber-200/70">
                <div className="space-y-0.5 max-w-xs">
                  <div className="flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
                    <span className="text-xs font-bold text-amber-900">Platform Maintenance Mode</span>
                  </div>
                  <p className="text-[11px] text-amber-700">
                    When enabled, student and teacher portals display scheduled maintenance notices.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSettings({ ...settings, maintenanceMode: !settings.maintenanceMode })}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer shrink-0 ${
                    settings.maintenanceMode ? 'bg-rose-600' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      settings.maintenanceMode ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Footer with Timestamp and Action */}
        <div className="p-4 sm:p-5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/40">
          <span className="text-xs text-slate-400">
            {settings.updatedAt ? (
              <>Last synchronized: <strong className="text-slate-600">{new Date(settings.updatedAt).toLocaleString()}</strong></>
            ) : (
              'Default system settings loaded'
            )}
          </span>

          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-md shadow-indigo-600/20 transition disabled:opacity-50 cursor-pointer self-start sm:self-auto"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Broadcasting Settings...' : 'Save Global Settings'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
