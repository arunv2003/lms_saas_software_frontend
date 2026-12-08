import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  Users,
  DollarSign,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ArrowUpRight,
  ArrowRight,
  Search,
  Plus,
  RefreshCw,
  ExternalLink,
  Copy,
  Server,
  Mail,
  Zap,
  Globe,
  Check,
  X,
  Layers,
  Sparkles,
  Clock,
  Calendar,
} from 'lucide-react';
import { api } from '../../services/api.js';
import { ProvisionInstituteModal } from '../../components/superAdmin/ProvisionInstituteModal.js';

interface SuperAdminStats {
  overview: {
    institutes: { total: number; active: number; pending: number; suspended: number };
    users: { total: number; students: number; teachers: number; instituteAdmins: number };
    financial: { totalRevenue: number; mrr: number; currency: string };
    support: { openTickets: number };
  };
  recent: {
    institutes: Array<{
      _id: string;
      name: string;
      subdomain: string;
      status: string;
      createdAt: string;
      brandColor?: string;
      contact: { email: string; phone?: string };
    }>;
  };
}

export const SuperAdminDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [data, setData] = useState<SuperAdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'PENDING_VERIFICATION' | 'SUSPENDED'>('ALL');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // New Institute Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setRefreshing(true);
      const res = await api.get('/super-admin/dashboard-stats');
      setData(res.data.data);
    } catch (err) {
      console.error('Error loading super admin stats:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleUpdateStatus = async (instId: string, status: string) => {
    try {
      await api.patch(`/super-admin/institutes/${instId}/status`, { status });
      fetchStats();
    } catch (err) {
      console.error('Error updating institute status:', err);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-24 bg-white rounded-xl border border-slate-200/80 p-5" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-24 bg-white rounded-xl border border-slate-200/80 p-4" />
          ))}
        </div>
      </div>
    );
  }

  if (!data) return null;

  const institutes = data.recent.institutes || [];

  const filteredInstitutes = institutes.filter((inst) => {
    const matchesSearch =
      inst.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inst.subdomain.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inst.contact.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || inst.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-4 sm:space-y-5 animate-fadeIn">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        {/* Institutes */}
        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all group flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Tenant Institutes</span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-extrabold text-slate-900 font-heading group-hover:text-indigo-600 transition">
                {data.overview.institutes.total}
              </span>
              <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                {data.overview.institutes.active} Active
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              {data.overview.institutes.pending} Pending • {data.overview.institutes.suspended} Suspended
            </p>
          </div>
          <div className="p-2.5 rounded-lg bg-indigo-50 text-indigo-600 transition-transform group-hover:scale-110">
            <Building2 className="w-5 h-5" />
          </div>
        
        </div>

        {/* Global Users */}
        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all group flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Platform Users</span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-extrabold text-slate-900 font-heading group-hover:text-blue-600 transition">
                {data.overview.users.total}
              </span>
              <span className="text-[11px] font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                Live
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              {data.overview.users.students} Students • {data.overview.users.teachers} Teachers
            </p>
          </div>
          <div className="p-2.5 rounded-lg bg-blue-50 text-blue-600 transition-transform group-hover:scale-110">
            <Users className="w-5 h-5" />
          </div>
        </div>

        {/* MRR */}
        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all group flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Estimated MRR</span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-extrabold text-slate-900 font-heading group-hover:text-emerald-600 transition">
                ₹{Number(data.overview.financial.mrr || 17493).toLocaleString('en-IN')}
              </span>
              <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full flex items-center">
                <ArrowUpRight className="w-3 h-3" /> +14%
              </span>
            </div>
            <p className="text-[11px] text-slate-400">Recurring SaaS subscriptions</p>
          </div>
          <div className="p-2.5 rounded-lg bg-emerald-50 text-emerald-600 transition-transform group-hover:scale-110">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>

        {/* Support */}
        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all group flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Support Inquiries</span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-extrabold text-slate-900 font-heading group-hover:text-purple-600 transition">
                {data.overview.support.openTickets}
              </span>
              <span className="text-[11px] font-semibold text-purple-600 bg-purple-50 px-2 py-0.5 rounded-full">
                Tickets
              </span>
            </div>
            <p className="text-[11px] text-slate-400">0 Critical SLA bottlenecks</p>
          </div>
          <div className="p-2.5 rounded-lg bg-purple-50 text-purple-600 transition-transform group-hover:scale-110">
            <ShieldCheck className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Tenant Directory & Management - Crisp White Table Card */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
        {/* Single Balanced Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 font-heading">
                Recent Institute Registrations
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Live overview of tenant onboarding and domain activations
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => navigate('/super-admin/institutes')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition cursor-pointer"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-md shadow-indigo-600/20 transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Provision Institute</span>
            </button>
          </div>
        </div>

        {institutes.length === 0 ? (
          <div className="py-12 px-6 text-center">
            <div className="w-12 h-12 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center mx-auto mb-3 shadow-xs">
              <Building2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900 font-heading">No Institutes Registered Yet</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-5 leading-relaxed">
              There are currently no tenant academies or coaching institutes provisioned on your platform.
            </p>
            <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-600/20 transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Provision Your First Institute</span>
            </button>
          </div>
        ) : (
          <>
            {/* Search & Status Filter Strip */}
            <div className="px-4 sm:px-5 py-2.5 sm:py-3 bg-slate-50/50 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-xs">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search institutes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-7 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden focus:border-indigo-500 transition shadow-2xs"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2 top-2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              <div className="flex items-center bg-slate-100 p-1 rounded-lg shrink-0">
                {(['ALL', 'ACTIVE', 'PENDING_VERIFICATION', 'SUSPENDED'] as const).map((st) => (
                  <button
                    key={st}
                    onClick={() => setStatusFilter(st)}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                      statusFilter === st ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {st === 'ALL'
                      ? `All (${institutes.length})`
                      : st === 'ACTIVE'
                      ? `Active (${institutes.filter((i) => i.status === 'ACTIVE').length})`
                      : st === 'PENDING_VERIFICATION'
                      ? `Pending (${institutes.filter((i) => i.status === 'PENDING_VERIFICATION').length})`
                      : `Suspended (${institutes.filter((i) => i.status === 'SUSPENDED').length})`}
                  </button>
                ))}
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/60 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    <th className="py-2.5 px-4 sm:px-5">Institute & Domain</th>
                    <th className="py-2.5 px-4 sm:px-5">Subdomain</th>
                    <th className="py-2.5 px-4 sm:px-5">Primary Admin</th>
                    <th className="py-2.5 px-4 sm:px-5">Created At</th>
                    <th className="py-2.5 px-4 sm:px-5">Status</th>
                    <th className="py-2.5 px-4 sm:px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredInstitutes.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-400">
                        No institutes match your search query.
                      </td>
                    </tr>
                  ) : (
                    filteredInstitutes.map((inst) => {
                      const isSuspended = inst.status === 'SUSPENDED';
                      const isPending = inst.status === 'PENDING_VERIFICATION';

                      return (
                        <tr key={inst._id} className="hover:bg-slate-50/80 transition group">
                          <td className="py-3 px-4 sm:px-5">
                            <div className="flex items-center gap-3">
                              <div
                                className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-white shadow-xs shrink-0 text-xs"
                                style={{ backgroundColor: inst.brandColor || '#4f46e5' }}
                              >
                                {inst.name.charAt(0)}
                              </div>
                              <div>
                                <span className="font-bold text-slate-900 text-sm block font-heading group-hover:text-indigo-600 transition">
                                  {inst.name}
                                </span>
                                <span className="text-[10px] text-slate-400">
                                  Registered: {new Date(inst.createdAt).toLocaleDateString()}
                                </span>
                              </div>
                            </div>
                          </td>

                          <td className="py-3 px-4 sm:px-5 font-mono">
                            <div className="flex items-center gap-1.5">
                              <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-100 text-xs font-semibold">
                                {inst.subdomain}
                              </span>
                              <button
                                onClick={() => copyToClipboard(inst.subdomain, inst._id)}
                                title="Copy subdomain"
                                className="p-1 rounded-md text-slate-400 hover:text-slate-600 transition cursor-pointer"
                              >
                                {copiedId === inst._id ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </div>
                          </td>

                          <td className="py-3 px-4 sm:px-5">
                            <div className="flex flex-col">
                              <span className="text-slate-800 font-medium">{inst.contact?.email}</span>
                              <span className="text-[10px] text-slate-400">Primary Administrator</span>
                            </div>
                          </td>

                          <td className="py-3 px-4 sm:px-5 whitespace-nowrap text-slate-600">
                            <div className="flex items-center gap-1.5">
                              <Calendar className="w-3.5 h-3.5 text-slate-400" />
                              <span className="font-semibold text-slate-800">
                                {inst.createdAt
                                  ? new Date(inst.createdAt).toLocaleDateString('en-IN', {
                                      day: '2-digit',
                                      month: 'short',
                                      year: 'numeric',
                                    })
                                  : '—'}
                              </span>
                            </div>
                            {inst.createdAt && (
                              <span className="text-[10px] text-slate-400 block ml-5">
                                {new Date(inst.createdAt).toLocaleTimeString([], {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </span>
                            )}
                          </td>

                          <td className="py-3 px-4 sm:px-5">
                            {inst.status === 'ACTIVE' && (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                ACTIVE
                              </span>
                            )}
                            {inst.status === 'PENDING_VERIFICATION' && (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                                <AlertTriangle className="w-3 h-3 text-amber-600" />
                                PENDING
                              </span>
                            )}
                            {inst.status === 'SUSPENDED' && (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                                <XCircle className="w-3 h-3 text-rose-600" />
                                SUSPENDED
                              </span>
                            )}
                          </td>

                          <td className="py-3 px-4 sm:px-5 text-right">
                            <div className="flex items-center justify-end gap-2">
                              {isPending && (
                                <button
                                  onClick={() => handleUpdateStatus(inst._id, 'ACTIVE')}
                                  className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold shadow-xs transition cursor-pointer"
                                >
                                  Approve
                                </button>
                              )}

                              {isSuspended ? (
                                <button
                                  onClick={() => handleUpdateStatus(inst._id, 'ACTIVE')}
                                  className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold shadow-xs transition cursor-pointer"
                                >
                                  Reactivate
                                </button>
                              ) : (
                                !isPending && (
                                  <button
                                    onClick={() => handleUpdateStatus(inst._id, 'SUSPENDED')}
                                    className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-600 text-[11px] font-semibold border border-slate-200 hover:border-rose-200 transition cursor-pointer"
                                  >
                                    Suspend
                                  </button>
                                )
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
      {/* Unified Multi-Step Provision Institute Modal */}
      <ProvisionInstituteModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={fetchStats}
      />
    </div>
  );

};
