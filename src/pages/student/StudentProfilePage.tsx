import React, { useEffect, useState } from 'react';
import api from '../../services/api.js';
import {
  User,
  Mail,
  Phone,
  CreditCard,
  Save,
  AlertCircle,
  Receipt,
  CheckCircle2,
} from 'lucide-react';
import { useAppDispatch } from '../../store/index.js';
import { updateUser } from '../../store/slices/authSlice.js';
import { ImageUpload } from '../../components/common/ImageUpload.js';

export const StudentProfilePage: React.FC = () => {
  const dispatch = useAppDispatch();
  const [profile, setProfile] = useState<any>(null);
  const [history, setHistory] = useState<any>({ enrollments: [], payments: [] });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form inputs
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');

  const fetchProfileAndHistory = async () => {
    try {
      setLoading(true);
      const [profRes, histRes] = await Promise.all([
        api.get('/student/profile'),
        api.get('/student/history'),
      ]);
      const userObj = profRes.data?.data;
      setProfile(userObj);
      if (userObj) {
        setFirstName(userObj.firstName || '');
        setLastName(userObj.lastName || '');
        setPhone(userObj.phone || '');
        setAvatarUrl(userObj.avatarUrl || '');
      }
      setHistory(histRes.data?.data || { enrollments: [], payments: [] });
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch student profile.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfileAndHistory();
  }, []);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      const res = await api.patch('/student/profile', {
        firstName,
        lastName,
        phone,
        avatarUrl,
      });
      const updated = res.data?.data;
      setProfile(updated);
      dispatch(updateUser(updated));
      alert('Profile updated successfully!');
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Account & Billing Settings</h1>
        <p className="text-sm text-slate-500">
          Manage your personal information, view active enrollments, and check payment transaction receipts.
        </p>
      </div>

      {loading && (
        <div className="flex items-center justify-center min-h-[300px]">
          <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm flex items-center space-x-2">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {!loading && !error && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Personal Information Form (1 col) */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-6">
            <div className="flex items-center space-x-3 pb-3 border-b border-slate-100">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-700 font-bold flex items-center justify-center text-lg">
                {firstName?.[0] || 'S'}
              </div>
              <div>
                <h3 className="font-extrabold text-slate-900 text-base">
                  {firstName} {lastName}
                </h3>
                <p className="text-xs text-slate-400">Student Account</p>
              </div>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">First Name <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Last Name <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email Address (Read-only)</label>
                <input
                  type="email"
                  value={profile?.email || ''}
                  disabled
                  className="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-xs text-slate-500 cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                />
              </div>

              <div className="pt-1">
                <ImageUpload
                  label="Profile Avatar Photo"
                  value={avatarUrl}
                  onChange={(url) => setAvatarUrl(url)}
                  category="avatar"
                  entityType="user_avatar"
                  aspect="circle"
                  helperText="Upload or drag a profile picture"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition flex items-center justify-center space-x-2 shadow-xs shadow-indigo-600/20"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? 'Saving Changes...' : 'Save Profile'}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Right Column: Billing & Enrollment Receipts (2 cols) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Payment Transactions */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="font-extrabold text-base text-slate-900 flex items-center space-x-2">
                  <Receipt className="w-5 h-5 text-indigo-600" />
                  <span>Payment Receipts & Invoices</span>
                </h3>
                <span className="text-xs text-slate-400">
                  {history.payments?.length || 0} Transactions
                </span>
              </div>

              {history.payments?.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-400">
                  No online payment transactions recorded.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-400 uppercase font-semibold">
                      <tr>
                        <th className="py-2.5 px-4">Date</th>
                        <th className="py-2.5 px-4">Item</th>
                        <th className="py-2.5 px-4">Amount</th>
                        <th className="py-2.5 px-4">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                      {history.payments.map((p: any) => (
                        <tr key={p._id}>
                          <td className="py-3 px-4">{new Date(p.createdAt).toLocaleDateString()}</td>
                          <td className="py-3 px-4 font-semibold text-slate-900">
                            {p.courseId?.title || 'Course Enrollment Fee'}
                          </td>
                          <td className="py-3 px-4">${p.amount}</td>
                          <td className="py-3 px-4">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                              {p.status || 'PAID'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Enrolled Batches History */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="font-extrabold text-base text-slate-900 flex items-center space-x-2">
                  <CreditCard className="w-5 h-5 text-indigo-600" />
                  <span>Academic Enrollment Roster</span>
                </h3>
              </div>

              <div className="divide-y divide-slate-100 text-xs">
                {history.enrollments?.map((enr: any) => (
                  <div key={enr._id} className="py-3 flex items-center justify-between">
                    <div>
                      <span className="font-bold text-slate-900 block text-sm">
                        {enr.courseId?.title || 'Enrolled Course'}
                      </span>
                      <span className="text-slate-500">
                        Batch: {enr.batchId?.name || 'Standard Batch'} • Enrolled on{' '}
                        {new Date(enr.enrolledAt).toLocaleDateString()}
                      </span>
                    </div>
                    <span className="px-2.5 py-1 bg-indigo-50 text-indigo-700 font-bold rounded-lg">
                      {enr.completionPercentage || 0}% Complete
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
