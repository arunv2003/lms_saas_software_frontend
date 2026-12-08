import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Building2,
  Search,
  RefreshCw,
  Copy,
  Check,
  AlertTriangle,
  XCircle,
  ChevronLeft,
  ChevronRight,
  Filter,
  Plus,
  X,
  CreditCard,
  FileText,
  ShieldCheck,
  CheckCircle2,
  ExternalLink,
  Sparkles,
  Lock,
  Globe,
  UploadCloud,
  Layers,
  ArrowRight,
  Eye,
  Trash2,
  Calendar,
  Zap,
  Edit3,
  Save,
  Clock,
  ShieldAlert,
  CheckCircle,
  Mail,
  Phone,
} from 'lucide-react';
import { api } from '../../services/api.js';
import { ProvisionInstituteModal } from '../../components/superAdmin/ProvisionInstituteModal.js';
import { TablePagination } from '../../components/common/TablePagination.js';
import { FileUpload } from '../../components/common/FileUpload.js';

interface DocumentItem {
  documentType: string;
  customCategory?: string;
  documentNumber?: string;
  documentUrl: string;
  verificationStatus?: 'VERIFIED' | 'PENDING' | 'REJECTED';
  uploadedAt?: string;
}

interface ComplianceInfo {
  registrationNumber?: string;
  taxGstNumber?: string;
  documentType?: string;
  documentUrl?: string;
  documents?: DocumentItem[];
  verificationStatus?: 'VERIFIED' | 'PENDING_REVIEW' | 'REJECTED';
  verifiedAt?: string;
  notes?: string;
}

interface InstituteItem {
  _id: string;
  name: string;
  subdomain: string;
  logoUrl?: string;
  brandColor?: string;
  instituteType?: string;
  academicClassification?: string;
  courseTracks?: string[];
  affiliatedBoardOrUniversity?: string;
  contact: {
    email: string;
    phone?: string;
    address?: string;
    city?: string;
    country?: string;
  };
  subscription?: {
    plan?: string;
    planSlug?: string;
    billingCycle?: 'MONTHLY' | 'YEARLY';
    status?: string;
    currentPeriodStart?: string;
    currentPeriodEnd?: string;
  };
  limits?: {
    maxStudents: number;
    maxCourses: number;
    maxStorageGB: number;
  };
  settings?: {
    enableLiveClass: boolean;
    enableParentPortal: boolean;
  };
  compliance?: ComplianceInfo;
  stats?: {
    students: number;
    teachers: number;
  };
  status: string;
  createdAt: string;
}

export const SuperAdminInstitutesPage: React.FC = () => {
  const [institutes, setInstitutes] = useState<InstituteItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('ALL');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Selected institute for KYC & details drawer
  const [selectedInstitute, setSelectedInstitute] = useState<InstituteItem | null>(null);

  // Edit Institute State
  const [editingInstitute, setEditingInstitute] = useState<InstituteItem | null>(null);
  const [instFeedback, setInstFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Multi-Step Onboarding Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [availablePlans, setAvailablePlans] = useState([
    {
      slug: 'starter',
      name: 'Starter Tier',
      priceMonthly: 2499,
      priceYearly: 24990,
      students: 250,
      courses: 20,
      storageGB: 10,
      liveClass: false,
      parentPortal: false,
      popular: false,
    },
    {
      slug: 'growth',
      name: 'Professional Scale',
      priceMonthly: 6999,
      priceYearly: 69990,
      students: 1500,
      courses: 100,
      storageGB: 50,
      liveClass: true,
      parentPortal: true,
      popular: true,
    },
    {
      slug: 'enterprise',
      name: 'Enterprise Custom',
      priceMonthly: 19999,
      priceYearly: 199990,
      students: 10000,
      courses: 500,
      storageGB: 200,
      liveClass: true,
      parentPortal: true,
      popular: false,
    },
  ]);

  const documentCategories = [
    'Certificate of Incorporation / Society Reg.',
    'PAN / GST Registration Certificate',
    'UGC / AICTE / Higher Ed Approval Letter',
    'Board Affiliation (CBSE / ICSE / State / IB)',
    'Fire Safety & Building Safety NOC',
    'Health, Hygiene & Sanitation NOC',
    'Pollution Control Board Clearance',
    'Campus Land Deed / Registered Lease Agreement',
    'Trust Deed / Memorandum of Association (MOA)',
    '12A & 80G Tax Exemption Certificates',
    'Bank Cancelled Cheque / Account Proof',
    'Director / Trustee KYC (Aadhaar / Passport)',
    'ISO / Quality Accreditation Certificate',
    'NAAC / NIRF / NBA Accreditation',
    'Electricity & Municipal Utility Bill',
    'Other / Custom Document Category',
  ];

  // Drawer Tabs & Editable Entitlements State
  const [drawerTab, setDrawerTab] = useState<'ENTITLEMENTS' | 'DOCUMENTS' | 'OVERVIEW'>('ENTITLEMENTS');
  const [savingEntitlements, setSavingEntitlements] = useState(false);
  const [drawerSuccessMsg, setDrawerSuccessMsg] = useState<string | null>(null);

  const [drawerEntitlements, setDrawerEntitlements] = useState({
    plan: 'Professional Scale',
    planSlug: 'growth',
    billingCycle: 'MONTHLY' as 'MONTHLY' | 'YEARLY',
    status: 'ACTIVE' as 'ACTIVE' | 'EXPIRED' | 'TRIAL' | 'GRACE_PERIOD',
    currentPeriodEnd: '',
    maxStudents: 1500,
    maxCourses: 100,
    maxStorageGB: 100,
    enableLiveClass: true,
    enableParentPortal: true,
  });

  // Drawer Inline Add Document State
  const [showAddDocForm, setShowAddDocForm] = useState(false);
  const [newDocData, setNewDocData] = useState({
    documentType: 'Certificate of Incorporation / Society Reg.',
    customCategory: '',
    documentNumber: '',
    documentUrl: '',
  });

  const openInstituteDrawer = (inst: InstituteItem) => {
    setSelectedInstitute(inst);
    setDrawerSuccessMsg(null);
    setShowAddDocForm(false);
    setDrawerEntitlements({
      plan: inst.subscription?.plan || 'Professional Scale',
      planSlug: inst.subscription?.planSlug || 'growth',
      billingCycle: inst.subscription?.billingCycle || 'MONTHLY',
      status: (inst.subscription?.status as any) || (inst.status === 'ACTIVE' ? 'ACTIVE' : 'TRIAL'),
      currentPeriodEnd: inst.subscription?.currentPeriodEnd
        ? new Date(inst.subscription.currentPeriodEnd).toISOString().split('T')[0]
        : '',
      maxStudents: inst.limits?.maxStudents || 1500,
      maxCourses: inst.limits?.maxCourses || 100,
      maxStorageGB: inst.limits?.maxStorageGB || 100,
      enableLiveClass: inst.settings?.enableLiveClass ?? true,
      enableParentPortal: inst.settings?.enableParentPortal ?? true,
    });
  };

  const handleSaveEntitlements = async () => {
    if (!selectedInstitute) return;
    try {
      setSavingEntitlements(true);
      setDrawerSuccessMsg(null);

      const payload = {
        subscription: {
          plan: drawerEntitlements.plan,
          planSlug: drawerEntitlements.planSlug,
          billingCycle: drawerEntitlements.billingCycle,
          status: drawerEntitlements.status,
          currentPeriodEnd: drawerEntitlements.currentPeriodEnd
            ? new Date(drawerEntitlements.currentPeriodEnd).toISOString()
            : undefined,
        },
        limits: {
          maxStudents: Number(drawerEntitlements.maxStudents),
          maxCourses: Number(drawerEntitlements.maxCourses),
          maxStorageGB: Number(drawerEntitlements.maxStorageGB),
        },
        settings: {
          enableLiveClass: Boolean(drawerEntitlements.enableLiveClass),
          enableParentPortal: Boolean(drawerEntitlements.enableParentPortal),
        },
      };

      const res = await api.patch(`/super-admin/institutes/${selectedInstitute._id}/entitlements`, payload);
      const updated = res.data.data.institute;

      // Update state locally
      setSelectedInstitute((prev) => (prev ? { ...prev, ...updated } : null));
      setInstitutes((prev) =>
        prev.map((inst) => (inst._id === selectedInstitute._id ? { ...inst, ...updated } : inst))
      );
      setDrawerSuccessMsg('Entitlements and license configuration saved successfully!');
      setTimeout(() => setDrawerSuccessMsg(null), 4000);
    } catch (err: any) {
      console.error('Error saving entitlements:', err);
      alert(err.response?.data?.message || 'Failed to update entitlements.');
    } finally {
      setSavingEntitlements(false);
    }
  };

  const handleQuickExtend = async (days: number) => {
    if (!selectedInstitute) return;
    const baseDate = drawerEntitlements.currentPeriodEnd
      ? new Date(drawerEntitlements.currentPeriodEnd)
      : new Date();
    const newDate = new Date(baseDate.getTime() + days * 24 * 60 * 60 * 1000);
    const dateStr = newDate.toISOString().split('T')[0];

    setDrawerEntitlements((prev) => ({
      ...prev,
      currentPeriodEnd: dateStr,
      status: 'ACTIVE',
    }));

    try {
      setSavingEntitlements(true);
      const res = await api.patch(`/super-admin/institutes/${selectedInstitute._id}/entitlements`, {
        subscription: {
          status: 'ACTIVE',
          currentPeriodEnd: newDate.toISOString(),
        },
      });
      const updated = res.data.data.institute;
      setSelectedInstitute((prev) => (prev ? { ...prev, ...updated } : null));
      setInstitutes((prev) =>
        prev.map((inst) => (inst._id === selectedInstitute._id ? { ...inst, ...updated } : inst))
      );
      setDrawerSuccessMsg(`Extended subscription license by +${days} days.`);
      setTimeout(() => setDrawerSuccessMsg(null), 4000);
    } catch (err) {
      console.error(err);
    } finally {
      setSavingEntitlements(false);
    }
  };

  const handleQuickExpire = async () => {
    if (!selectedInstitute) return;
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const dateStr = yesterday.toISOString().split('T')[0];

    setDrawerEntitlements((prev) => ({
      ...prev,
      currentPeriodEnd: dateStr,
      status: 'EXPIRED',
    }));

    try {
      setSavingEntitlements(true);
      const res = await api.patch(`/super-admin/institutes/${selectedInstitute._id}/entitlements`, {
        subscription: {
          status: 'EXPIRED',
          currentPeriodEnd: yesterday.toISOString(),
        },
      });
      const updated = res.data.data.institute;
      setSelectedInstitute((prev) => (prev ? { ...prev, ...updated } : null));
      setInstitutes((prev) =>
        prev.map((inst) => (inst._id === selectedInstitute._id ? { ...inst, ...updated } : inst))
      );
      setDrawerSuccessMsg('Subscription status set to EXPIRED. Non-admin logins are now locked.');
      setTimeout(() => setDrawerSuccessMsg(null), 4000);
    } catch (err) {
      console.error(err);
    } finally {
      setSavingEntitlements(false);
    }
  };

  const handleAddNewDocumentToInstitute = async () => {
    if (!selectedInstitute) return;
    if (!newDocData.documentUrl.trim()) {
      alert('Document URL is required.');
      return;
    }

    const docType =
      newDocData.documentType === 'Other / Custom Document Category' && newDocData.customCategory.trim()
        ? newDocData.customCategory.trim()
        : newDocData.documentType;

    const existingDocs = selectedInstitute.compliance?.documents || [];
    const updatedDocs = [
      ...existingDocs,
      {
        documentType: docType,
        documentNumber: newDocData.documentNumber.trim(),
        documentUrl: newDocData.documentUrl.trim(),
        verificationStatus: 'VERIFIED' as const,
        uploadedAt: new Date().toISOString(),
      },
    ];

    try {
      setSavingEntitlements(true);
      const res = await api.patch(`/super-admin/institutes/${selectedInstitute._id}/entitlements`, {
        compliance: {
          documents: updatedDocs,
          verificationStatus: 'VERIFIED',
        },
      });
      const updated = res.data.data.institute;
      setSelectedInstitute((prev) => (prev ? { ...prev, ...updated } : null));
      setInstitutes((prev) =>
        prev.map((inst) => (inst._id === selectedInstitute._id ? { ...inst, ...updated } : inst))
      );
      setShowAddDocForm(false);
      setNewDocData({
        documentType: 'Certificate of Incorporation / Society Reg.',
        customCategory: '',
        documentNumber: '',
        documentUrl: '',
      });
      setDrawerSuccessMsg('Compliance document attached and verified.');
      setTimeout(() => setDrawerSuccessMsg(null), 4000);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to add document.');
    } finally {
      setSavingEntitlements(false);
    }
  };

  const handleUpdateDocStatus = async (index: number, newStatus: 'VERIFIED' | 'REJECTED') => {
    if (!selectedInstitute || !selectedInstitute.compliance?.documents) return;
    const docs = [...selectedInstitute.compliance.documents];
    docs[index] = { ...docs[index], verificationStatus: newStatus };

    try {
      setSavingEntitlements(true);
      const res = await api.patch(`/super-admin/institutes/${selectedInstitute._id}/entitlements`, {
        compliance: {
          documents: docs,
        },
      });
      const updated = res.data.data.institute;
      setSelectedInstitute((prev) => (prev ? { ...prev, ...updated } : null));
      setInstitutes((prev) =>
        prev.map((inst) => (inst._id === selectedInstitute._id ? { ...inst, ...updated } : inst))
      );
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to update document status.');
    } finally {
      setSavingEntitlements(false);
    }
  };

  const handleUpdateKYCStatus = async (newStatus: 'VERIFIED' | 'PENDING_REVIEW' | 'REJECTED') => {
    if (!selectedInstitute) return;
    try {
      setSavingEntitlements(true);
      const res = await api.patch(`/super-admin/institutes/${selectedInstitute._id}/entitlements`, {
        compliance: {
          verificationStatus: newStatus,
        },
      });
      const updated = res.data.data.institute;
      setSelectedInstitute((prev) => (prev ? { ...prev, ...updated } : null));
      setInstitutes((prev) =>
        prev.map((inst) => (inst._id === selectedInstitute._id ? { ...inst, ...updated } : inst))
      );
      setDrawerSuccessMsg(`Institute KYC status updated to ${newStatus}.`);
      setTimeout(() => setDrawerSuccessMsg(null), 4000);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to update KYC status.');
    } finally {
      setSavingEntitlements(false);
    }
  };

  const [debouncedSearch, setDebouncedSearch] = useState(search);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    fetchInstitutes();
  }, [page, limit, status, debouncedSearch]);

  useEffect(() => {
    const fetchDbPlans = async () => {
      try {
        const res = await api.get('/auth/plans');
        if (res.data?.data?.plans && Array.isArray(res.data.data.plans) && res.data.data.plans.length > 0) {
          const mapped = res.data.data.plans.map((p: any) => ({
            slug: p.slug,
            name: p.name,
            priceMonthly: p.priceMonthly,
            priceYearly: p.priceYearly,
            students: p.limits?.maxStudents ?? 250,
            courses: p.limits?.maxCourses ?? 20,
            storageGB: p.limits?.maxStorageGB ?? 15,
            liveClass: (p.limits?.maxStudents ?? 250) > 250 || p.slug !== 'starter',
            parentPortal: (p.limits?.maxStudents ?? 250) > 250 || p.slug !== 'starter',
            popular: Boolean(p.isPopular),
          }));
          setAvailablePlans(mapped);
        }
      } catch (err) {
        console.error('Failed to load DB plans for SuperAdminInstitutesPage:', err);
      }
    };
    fetchDbPlans();
  }, []);

  const fetchInstitutes = async () => {
    try {
      setLoading(true);
      const res = await api.get('/super-admin/institutes', {
        params: {
          page,
          limit,
          search: debouncedSearch.trim() || undefined,
          status: status === 'ALL' ? undefined : status,
        },
      });
      const data = res.data.data;
      setInstitutes(data.institutes);
      setTotalPages(data.pagination?.totalPages || data.pagination?.pages || 1);
      setTotalCount(data.pagination?.total || 0);
    } catch (err) {
      console.error('Error fetching institutes:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setDebouncedSearch(search);
    setPage(1);
    fetchInstitutes();
  };

  const handleUpdateStatus = async (instId: string, newStatus: string) => {
    try {
      await api.patch(`/super-admin/institutes/${instId}/status`, { status: newStatus });
      fetchInstitutes();
      if (selectedInstitute && selectedInstitute._id === instId) {
        setSelectedInstitute({ ...selectedInstitute, status: newStatus });
      }
    } catch (err) {
      console.error('Error updating status:', err);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleOpenEditInstituteModal = (inst: InstituteItem) => {
    setEditingInstitute(inst);
    setIsModalOpen(true);
  };

  const handleDeleteInstitute = async (instId: string, name: string) => {
    if (!window.confirm(`Are you sure you want to delete institute "${name}"? This will suspend their tenant access.`)) return;
    try {
      await api.delete(`/super-admin/institutes/${instId}`);
      setInstFeedback({ type: 'success', message: `Institute "${name}" deleted successfully.` });
      setInstitutes((prev) => prev.filter((i) => i._id !== instId));
      setTotalCount((prev) => Math.max(0, prev - 1));
      setTimeout(() => setInstFeedback(null), 3500);
    } catch (err: any) {
      setInstFeedback({ type: 'error', message: err.response?.data?.message || 'Failed to delete institute.' });
    }
  };

  const handleOpenModal = () => {
    setEditingInstitute(null);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-4 sm:space-y-5 animate-fadeIn">
      {/* Alert Notification */}
      {instFeedback && (
        <div
          className={`p-3 rounded-xl flex items-center justify-between text-xs font-semibold animate-fadeIn ${
            instFeedback.type === 'success'
              ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border border-rose-200 text-rose-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {instFeedback.type === 'success' ? <Check className="w-4 h-4 text-emerald-600" /> : <ShieldAlert className="w-4 h-4 text-rose-600" />}
            <span>{instFeedback.message}</span>
          </div>
          <button onClick={() => setInstFeedback(null)} className="p-1 rounded-lg hover:bg-black/5 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    
      {/* Institutes Unified Card (Card Header + Filters Toolbar + Table) */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
        {/* Card Header with Title, Count & Primary Action */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 font-heading">
              Institute Registrations
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Manage tenant institutes, custom subdomains, subscription packages, and KYC compliance.
            </p>
          </div>

          <button
            onClick={handleOpenModal}
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-600/20 transition cursor-pointer shrink-0 self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Provision New Institute</span>
          </button>
        </div>

        {/* Filters Toolbar */}
        <div className="p-3.5 sm:p-4 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-slate-50/40">
          <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search by institute name, subdomain, or admin email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-8 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden focus:border-indigo-500 focus:bg-white transition shadow-2xs"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </form>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 flex items-center gap-1 font-semibold">
              <Filter className="w-3.5 h-3.5" /> Status:
            </span>
            <div className="flex items-center bg-slate-200/60 p-1 rounded-xl">
              {['ALL', 'ACTIVE', 'PENDING_VERIFICATION', 'SUSPENDED'].map((st) => (
                <button
                  key={st}
                  onClick={() => {
                    setStatus(st);
                    setPage(1);
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    status === st ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {st === 'ALL' ? 'All' : st === 'PENDING_VERIFICATION' ? 'Pending' : st.charAt(0) + st.slice(1).toLowerCase()}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left border-collapse text-xs whitespace-nowrap min-w-full">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-2.5 px-4 sm:px-5 whitespace-nowrap">Institute & Domain</th>
                <th className="py-2.5 px-4 sm:px-5 whitespace-nowrap">Email</th>
                <th className="py-2.5 px-4 sm:px-5 whitespace-nowrap">Mobile</th>
                <th className="py-2.5 px-4 sm:px-5 whitespace-nowrap">Package & Quota</th>
                <th className="py-2.5 px-4 sm:px-5 whitespace-nowrap">Compliance Documents</th>
                <th className="py-2.5 px-4 sm:px-5 whitespace-nowrap">Enrolled Members</th>
                <th className="py-2.5 px-4 sm:px-5 whitespace-nowrap">License Status</th>
                <th className="py-2.5 px-4 sm:px-5 whitespace-nowrap">Created Date</th>
                <th className="py-2.5 px-4 sm:px-5 text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400 whitespace-nowrap">
                    Loading tenant institutes...
                  </td>
                </tr>
              ) : institutes.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-500 whitespace-nowrap">
                    No institutes found matching your query.
                  </td>
                </tr>
              ) : (
                institutes.map((inst) => {
                  const docCount = (inst.compliance?.documents?.length || 0) + (inst.compliance?.documentUrl ? 1 : 0);
                  const isVerified = inst.compliance?.verificationStatus === 'VERIFIED';
                  const isExpired =
                    inst.subscription?.status === 'EXPIRED' ||
                    (inst.subscription?.currentPeriodEnd && new Date(inst.subscription.currentPeriodEnd) < new Date());

                  return (
                    <tr key={inst._id} className="hover:bg-slate-50/80 transition group">
                      <td className="py-3 px-4 sm:px-5 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-9 h-9 rounded-lg flex items-center justify-center font-bold text-white shadow-xs shrink-0 overflow-hidden text-xs"
                            style={{ backgroundColor: inst.brandColor || '#4f46e5' }}
                          >
                            {inst.logoUrl ? (
                              <img src={inst.logoUrl} alt={inst.name} className="w-full h-full object-cover" />
                            ) : (
                              inst.name.charAt(0)
                            )}
                          </div>
                          <div>
                            <span className="font-bold text-slate-900 text-sm block font-heading group-hover:text-indigo-600 transition">
                              {inst.name}
                            </span>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              <span className="text-[11px] font-mono text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md font-semibold">
                                {inst.subdomain}
                              </span>
                              <button
                                onClick={() => copyToClipboard(inst.subdomain, inst._id)}
                                title="Copy subdomain"
                                className="p-1 rounded-md text-slate-400 hover:text-slate-600 transition"
                              >
                                {copiedId === inst._id ? (
                                  <Check className="w-3 h-3 text-emerald-600" />
                                ) : (
                                  <Copy className="w-3 h-3" />
                                )}
                              </button>
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4 sm:px-5 whitespace-nowrap">
                        <div className="flex items-center gap-1.5 text-slate-600">
                          <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="font-medium text-slate-800">{inst.contact?.email || '—'}</span>
                        </div>
                      </td>

                      <td className="py-3 px-4 sm:px-5 whitespace-nowrap">
                        <div className="flex items-center gap-1.5 text-slate-600">
                          <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="font-medium text-slate-800">{inst.contact?.phone || '—'}</span>
                        </div>
                      </td>

                      <td className="py-3 px-4 sm:px-5 whitespace-nowrap">
                        <div className="flex flex-col">
                          <span className="font-bold text-slate-900 flex items-center gap-1">
                            <CreditCard className="w-3 h-3 text-indigo-600" />
                            {inst.subscription?.plan || 'Professional Scale'}
                          </span>
                          <span className="text-[10px] text-slate-400 capitalize">
                            Cycle: {inst.subscription?.billingCycle || 'MONTHLY'} • Max {inst.limits?.maxStudents || 1500} St.
                          </span>
                        </div>
                      </td>

                      <td className="py-3 px-4 sm:px-5 whitespace-nowrap">
                        {isVerified ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <ShieldCheck className="w-3 h-3 text-emerald-600" />
                            KYC VERIFIED ({docCount} Docs)
                          </span>
                        ) : docCount > 0 ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                            <FileText className="w-3 h-3 text-amber-600" />
                            {docCount} DOCS SUBMITTED
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
                            PENDING DOCS
                          </span>
                        )}
                        {inst.compliance?.registrationNumber && (
                          <span className="text-[10px] font-mono text-slate-400 block mt-0.5">
                            Reg: {inst.compliance.registrationNumber}
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4 sm:px-5 text-slate-600 whitespace-nowrap">
                        <span className="font-semibold text-slate-900">{inst.stats?.students || 0}</span> students •{' '}
                        <span className="font-semibold text-slate-900">{inst.stats?.teachers || 0}</span> teachers
                      </td>

                      <td className="py-3 px-4 sm:px-5 whitespace-nowrap">
                        {isExpired ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-red-50 text-red-700 border border-red-200">
                            <AlertTriangle className="w-3 h-3 text-red-500" />
                            EXPIRED
                          </span>
                        ) : inst.status === 'ACTIVE' ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            ACTIVE
                          </span>
                        ) : inst.status === 'PENDING_VERIFICATION' ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                            <AlertTriangle className="w-3 h-3" />
                            PENDING
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-red-50 text-red-700 border border-red-200">
                            <XCircle className="w-3 h-3" />
                            SUSPENDED
                          </span>
                        )}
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

                      <td className="py-3 px-4 sm:px-5 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => openInstituteDrawer(inst)}
                            className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-indigo-50 hover:text-indigo-600 text-slate-700 text-[11px] font-bold transition flex items-center gap-1 cursor-pointer"
                            title="Details & Entitlements"
                          >
                            <Eye className="w-3.5 h-3.5" />
                           
                          </button>

                          <button
                            onClick={() => handleOpenEditInstituteModal(inst)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition cursor-pointer"
                            title="Edit Institute"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>

                          {/* <button
                            onClick={() => handleDeleteInstitute(inst._id, inst.name)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                            title="Delete Institute"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button> */}

                          {inst.status === 'SUSPENDED' ? (
                            <button
                              onClick={() => handleUpdateStatus(inst._id, 'ACTIVE')}
                              className="px-2 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold shadow-xs transition cursor-pointer"
                            >
                              Reactivate
                            </button>
                          ) : (
                            <button
                              onClick={() => handleUpdateStatus(inst._id, 'SUSPENDED')}
                              className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-red-50 text-slate-600 hover:text-red-600 text-[11px] font-semibold border border-slate-200 hover:border-red-200 transition cursor-pointer"
                            >
                              Suspend
                            </button>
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
          itemName="institutes"
          isLoading={loading}
        />

      </div>

      {/* Unified Multi-Step Provision & Edit Institute Modal */}
      <ProvisionInstituteModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingInstitute(null);
        }}
        onSuccess={() => {
          fetchInstitutes();
          if (editingInstitute && selectedInstitute && selectedInstitute._id === editingInstitute._id) {
            api.get(`/super-admin/institutes/${editingInstitute._id}`).then((res) => {
              if (res.data?.data?.institute) setSelectedInstitute(res.data.data.institute);
            });
          }
          setEditingInstitute(null);
        }}
        instituteToEdit={editingInstitute}
      />

      {/* Institute Details & KYC Inspection Drawer/Modal */}
      {selectedInstitute && createPortal(
        <div className="fixed inset-0 z-[9999] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 lg:p-8 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-4xl lg:max-w-5xl w-full shadow-2xl relative animate-scaleUp my-auto max-h-[90vh] flex flex-col overflow-hidden border border-slate-200">
            {/* Modal Header */}
            <div className="p-6 sm:px-8 sm:py-6 border-b border-slate-100 flex items-center justify-between shrink-0 bg-white">
              <div className="flex items-center gap-4">
                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center font-bold text-white shadow-xs shrink-0 overflow-hidden text-lg"
                  style={{ backgroundColor: selectedInstitute.brandColor || '#4f46e5' }}
                >
                  {selectedInstitute.logoUrl ? (
                    <img src={selectedInstitute.logoUrl} alt={selectedInstitute.name} className="w-full h-full object-cover" />
                  ) : (
                    selectedInstitute.name.charAt(0)
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h3 className="font-bold text-slate-900 text-xl font-heading">{selectedInstitute.name}</h3>
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] uppercase border ${
                        selectedInstitute.status === 'ACTIVE'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : selectedInstitute.status === 'SUSPENDED'
                          ? 'bg-red-50 text-red-700 border-red-200'
                          : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}
                    >
                      {selectedInstitute.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="font-mono text-xs text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-md font-semibold">
                      {selectedInstitute.subdomain}.lmsplatform.com
                    </span>
                    <span className="text-slate-400 text-xs">•</span>
                    <span className={`text-xs px-2 py-0.5 rounded-md font-semibold ${
                      selectedInstitute.academicClassification === 'COLLEGE' || selectedInstitute.instituteType === 'COLLEGE' || selectedInstitute.instituteType === 'UNIVERSITY'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}>
                      {selectedInstitute.academicClassification === 'COLLEGE' || selectedInstitute.instituteType === 'COLLEGE' || selectedInstitute.instituteType === 'UNIVERSITY'
                        ? '🎓 College & Degree'
                        : '🏫 School (LKG - 12th)'}
                    </span>
                    {selectedInstitute.affiliatedBoardOrUniversity && (
                      <span className="text-xs text-slate-500 font-medium truncate max-w-xs">
                        • {selectedInstitute.affiliatedBoardOrUniversity}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleOpenEditInstituteModal(selectedInstitute)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-200 text-xs font-semibold text-slate-700 transition cursor-pointer shadow-2xs"
                  title="Edit All Institute Details"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit Profile</span>
                </button>
                <button
                  onClick={() => setSelectedInstitute(null)}
                  className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-700 transition cursor-pointer text-lg"
                  title="Close Modal"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Success Feedback Alert */}
            {drawerSuccessMsg && (
              <div className="mx-6 sm:mx-8 mt-4 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2 shrink-0">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="font-medium">{drawerSuccessMsg}</span>
              </div>
            )}

            {/* Tabs Navigation Bar */}
            <div className="flex border-b border-slate-200 px-6 sm:px-8 pt-2 gap-2 bg-slate-50/80 shrink-0 overflow-x-auto">
              <button
                type="button"
                onClick={() => setDrawerTab('ENTITLEMENTS')}
                className={`pb-3 px-4 text-xs font-bold transition border-b-2 flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                  drawerTab === 'ENTITLEMENTS'
                    ? 'border-indigo-600 text-indigo-700'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Zap className="w-3.5 h-3.5" />
                <span>Entitlements & License</span>
              </button>
              <button
                type="button"
                onClick={() => setDrawerTab('DOCUMENTS')}
                className={`pb-3 px-4 text-xs font-bold transition border-b-2 flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                  drawerTab === 'DOCUMENTS'
                    ? 'border-indigo-600 text-indigo-700'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>KYC Documents ({selectedInstitute.compliance?.documents?.length || (selectedInstitute.compliance?.documentUrl ? 1 : 0)})</span>
              </button>
              <button
                type="button"
                onClick={() => setDrawerTab('OVERVIEW')}
                className={`pb-3 px-4 text-xs font-bold transition border-b-2 flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                  drawerTab === 'OVERVIEW'
                    ? 'border-indigo-600 text-indigo-700'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>Overview & Analytics</span>
              </button>
            </div>

            {/* Modal Body Content (Single Smooth Scroll) */}
            <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-6 text-xs bg-slate-50/30">
              {/* TAB 1: ENTITLEMENTS & LICENSE */}
              {drawerTab === 'ENTITLEMENTS' && (
                <div className="space-y-6">
                  {/* License Expiry & Validity Card */}
                  <div className="p-5 rounded-2xl bg-indigo-50/70 border border-indigo-100 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-indigo-950 text-sm">License Expiry & Global Access</span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] uppercase border ${
                              drawerEntitlements.status === 'EXPIRED'
                                ? 'bg-red-50 text-red-700 border-red-200'
                                : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            }`}
                          >
                            {drawerEntitlements.status}
                          </span>
                        </div>
                        <span className="text-[11px] text-indigo-700 mt-0.5 block">
                          When expired, student and teacher logins across all modules are automatically locked.
                        </span>
                      </div>

                      <div className="flex items-center gap-2 flex-wrap">
                        <button
                          type="button"
                          onClick={() => handleQuickExtend(30)}
                          disabled={savingEntitlements}
                          className="px-3.5 py-2 rounded-xl bg-white hover:bg-indigo-100 border border-indigo-200 font-bold text-indigo-700 text-xs transition shadow-2xs cursor-pointer"
                        >
                          +30 Days
                        </button>
                        <button
                          type="button"
                          onClick={() => handleQuickExtend(365)}
                          disabled={savingEntitlements}
                          className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 font-bold text-white text-xs transition shadow-xs cursor-pointer"
                        >
                          +1 Year (365d)
                        </button>
                        <button
                          type="button"
                          onClick={handleQuickExpire}
                          disabled={savingEntitlements}
                          className="px-3.5 py-2 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 font-bold text-red-700 text-xs transition cursor-pointer"
                        >
                          Expire License Now
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-indigo-100/90">
                      <div>
                        <label className="text-[11px] font-bold text-indigo-900 block mb-1.5">
                          License Expiration Date
                        </label>
                        <input
                          type="date"
                          value={drawerEntitlements.currentPeriodEnd}
                          onChange={(e) =>
                            setDrawerEntitlements({ ...drawerEntitlements, currentPeriodEnd: e.target.value })
                          }
                          className="w-full px-3.5 py-2.5 bg-white border border-indigo-200 rounded-xl text-xs text-slate-800 font-mono font-semibold focus:outline-hidden focus:border-indigo-500 shadow-2xs"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-indigo-900 block mb-1.5">
                          Subscription License Status
                        </label>
                        <select
                          value={drawerEntitlements.status}
                          onChange={(e) =>
                            setDrawerEntitlements({
                              ...drawerEntitlements,
                              status: e.target.value as any,
                            })
                          }
                          className="w-full px-3.5 py-2.5 bg-white border border-indigo-200 rounded-xl text-xs text-slate-800 font-semibold focus:outline-hidden focus:border-indigo-500 shadow-2xs"
                        >
                          <option value="ACTIVE">ACTIVE (Full Portal Access)</option>
                          <option value="EXPIRED">EXPIRED (Non-Admin Logins Blocked)</option>
                          <option value="TRIAL">TRIAL (Evaluation License)</option>
                          <option value="GRACE_PERIOD">GRACE_PERIOD</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Plan & Resource Quotas */}
                  <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-4">
                    <span className="font-bold text-slate-900 block text-sm">Package Quotas & Tier Entitlements</span>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-[11px] font-semibold text-slate-600 block mb-1.5">Assigned Plan Tier</label>
                        <select
                          value={drawerEntitlements.planSlug}
                          onChange={(e) => {
                            const found = availablePlans.find((p) => p.slug === e.target.value);
                            setDrawerEntitlements({
                              ...drawerEntitlements,
                              planSlug: e.target.value,
                              plan: found ? found.name : drawerEntitlements.plan,
                              maxStudents: found ? found.students : drawerEntitlements.maxStudents,
                              maxCourses: found ? found.courses : drawerEntitlements.maxCourses,
                              enableLiveClass: found ? found.liveClass : drawerEntitlements.enableLiveClass,
                            });
                          }}
                          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-semibold focus:outline-hidden focus:border-indigo-500"
                        >
                          {availablePlans.map((p) => (
                            <option key={p.slug} value={p.slug}>
                              {p.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="text-[11px] font-semibold text-slate-600 block mb-1.5">Billing Tenure</label>
                        <select
                          value={drawerEntitlements.billingCycle}
                          onChange={(e) =>
                            setDrawerEntitlements({
                              ...drawerEntitlements,
                              billingCycle: e.target.value as any,
                            })
                          }
                          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-semibold focus:outline-hidden focus:border-indigo-500"
                        >
                          <option value="MONTHLY">Monthly Billing</option>
                          <option value="YEARLY">Yearly Billing (2 Months Discount)</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                        <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                          Max Students Limit
                        </label>
                        <input
                          type="number"
                          value={drawerEntitlements.maxStudents}
                          onChange={(e) =>
                            setDrawerEntitlements({
                              ...drawerEntitlements,
                              maxStudents: parseInt(e.target.value) || 0,
                            })
                          }
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-mono font-bold text-slate-900 focus:outline-hidden focus:border-indigo-500"
                        />
                      </div>
                      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                        <label className="text-[11px] font-semibold text-slate-500 block mb-1">Max Courses Limit</label>
                        <input
                          type="number"
                          value={drawerEntitlements.maxCourses}
                          onChange={(e) =>
                            setDrawerEntitlements({
                              ...drawerEntitlements,
                              maxCourses: parseInt(e.target.value) || 0,
                            })
                          }
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-mono font-bold text-slate-900 focus:outline-hidden focus:border-indigo-500"
                        />
                      </div>
                      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                        <label className="text-[11px] font-semibold text-slate-500 block mb-1">NVMe Storage (GB)</label>
                        <input
                          type="number"
                          value={drawerEntitlements.maxStorageGB}
                          onChange={(e) =>
                            setDrawerEntitlements({
                              ...drawerEntitlements,
                              maxStorageGB: parseInt(e.target.value) || 0,
                            })
                          }
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-mono font-bold text-slate-900 focus:outline-hidden focus:border-indigo-500"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Module Feature Switches (Side-by-Side Grid) */}
                  <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-4">
                    <span className="font-bold text-slate-900 block text-sm">Module Feature Entitlements</span>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <label className="flex items-start gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer hover:bg-slate-100/70 transition">
                        <input
                          type="checkbox"
                          checked={drawerEntitlements.enableLiveClass}
                          onChange={(e) =>
                            setDrawerEntitlements({ ...drawerEntitlements, enableLiveClass: e.target.checked })
                          }
                          className="mt-0.5 rounded-sm text-indigo-600 focus:ring-indigo-500 h-4 w-4"
                        />
                        <div>
                          <span className="font-bold text-slate-900 block text-xs">Interactive Live Classes</span>
                          <span className="text-[11px] text-slate-500 mt-0.5 block leading-relaxed">
                            When disabled, live class scheduling is restricted with a 403 error, locking the live lecture rooms.
                          </span>
                        </div>
                      </label>

                      <label className="flex items-start gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer hover:bg-slate-100/70 transition">
                        <input
                          type="checkbox"
                          checked={drawerEntitlements.enableParentPortal}
                          onChange={(e) =>
                            setDrawerEntitlements({ ...drawerEntitlements, enableParentPortal: e.target.checked })
                          }
                          className="mt-0.5 rounded-sm text-indigo-600 focus:ring-indigo-500 h-4 w-4"
                        />
                        <div>
                          <span className="font-bold text-slate-900 block text-xs">Parent Portal & SMS Linking</span>
                          <span className="text-[11px] text-slate-500 mt-0.5 block leading-relaxed">
                            Grants parent access to attendance logs, grade progress reports, and automated fee invoice notifications.
                          </span>
                        </div>
                      </label>
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="button"
                      onClick={handleSaveEntitlements}
                      disabled={savingEntitlements}
                      className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-600/20 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      <Save className="w-4 h-4" />
                      <span>{savingEntitlements ? 'Saving Entitlements...' : 'Save All Entitlements'}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 2: KYC & COMPLIANCE DOCUMENTS */}
              {drawerTab === 'DOCUMENTS' && (
                <div className="space-y-6">
                  {/* Master KYC Verification Banner */}
                  <div className="p-5 rounded-2xl bg-white border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 text-sm">Institutional KYC Status</span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] uppercase border ${
                            selectedInstitute.compliance?.verificationStatus === 'VERIFIED'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : selectedInstitute.compliance?.verificationStatus === 'REJECTED'
                              ? 'bg-red-50 text-red-700 border-red-200'
                              : 'bg-amber-50 text-amber-700 border-amber-200'
                          }`}
                        >
                          {selectedInstitute.compliance?.verificationStatus || 'PENDING_REVIEW'}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-500 mt-0.5 block">
                        Verify and approve regulatory compliance to grant enterprise certification.
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleUpdateKYCStatus('VERIFIED')}
                        disabled={savingEntitlements}
                        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition shadow-xs cursor-pointer"
                      >
                        Approve KYC
                      </button>
                      <button
                        type="button"
                        onClick={() => handleUpdateKYCStatus('REJECTED')}
                        disabled={savingEntitlements}
                        className="px-4 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-bold text-xs transition cursor-pointer"
                      >
                        Reject KYC
                      </button>
                    </div>
                  </div>

                  {/* Identification Numbers */}
                  <div className="p-4 rounded-2xl bg-white border border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-4 shadow-2xs">
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <span className="text-[10px] text-slate-500 uppercase font-bold block mb-1">Registration / CIN Number</span>
                      <span className="font-mono font-bold text-slate-900 text-sm">
                        {selectedInstitute.compliance?.registrationNumber || 'Not Specified'}
                      </span>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <span className="text-[10px] text-slate-500 uppercase font-bold block mb-1">Tax GSTIN Number</span>
                      <span className="font-mono font-bold text-slate-900 text-sm">
                        {selectedInstitute.compliance?.taxGstNumber || 'Not Specified'}
                      </span>
                    </div>
                  </div>

                  {/* Attached Documents List */}
                  <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-bold text-slate-900 text-sm block">
                          Attached Verification Documents ({selectedInstitute.compliance?.documents?.length || (selectedInstitute.compliance?.documentUrl ? 1 : 0)})
                        </span>
                        <span className="text-[11px] text-slate-500">
                          Review documents or attach government clearances, NOCs, and society bylaws.
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowAddDocForm(!showAddDocForm)}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold rounded-xl text-xs transition cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Document</span>
                      </button>
                    </div>

                    {/* Inline Add Document Form */}
                    {showAddDocForm && (
                      <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200 space-y-3 animate-fadeIn">
                        <span className="font-bold text-indigo-950 block text-xs">
                          Attach Document Category
                        </span>
                        <div>
                          <label className="text-[10px] font-semibold text-slate-600 block mb-1">
                            Document Category
                          </label>
                          <select
                            value={newDocData.documentType}
                            onChange={(e) => setNewDocData({ ...newDocData, documentType: e.target.value })}
                            className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold focus:outline-hidden focus:border-indigo-500"
                          >
                            {documentCategories.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                          {newDocData.documentType === 'Other / Custom Document Category' && (
                            <input
                              type="text"
                              placeholder="Type custom category name (e.g. Fire Safety Clearance)..."
                              value={newDocData.customCategory}
                              onChange={(e) => setNewDocData({ ...newDocData, customCategory: e.target.value })}
                              className="w-full mt-2 px-3 py-2 bg-white border border-amber-300 rounded-xl text-xs"
                            />
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="text-[10px] font-semibold text-slate-600 block mb-1">
                              Document ID / Reference #
                            </label>
                            <input
                              type="text"
                              placeholder="e.g. NOC-2026-99"
                              value={newDocData.documentNumber}
                              onChange={(e) => setNewDocData({ ...newDocData, documentNumber: e.target.value })}
                              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono"
                            />
                          </div>
                          <div>
                            <FileUpload
                              label="Upload Compliance Document *"
                              value={newDocData.documentUrl}
                              onChange={(url) => setNewDocData({ ...newDocData, documentUrl: url })}
                              category="document"
                              compact={true}
                              helperText="PDF, DOCX, or Image (Max 50MB)"
                            />
                          </div>
                        </div>

                        <div className="flex justify-end gap-2 pt-2">
                          <button
                            type="button"
                            onClick={() => setShowAddDocForm(false)}
                            className="px-3 py-1.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={handleAddNewDocumentToInstitute}
                            disabled={savingEntitlements}
                            className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-xs cursor-pointer"
                          >
                            Save Document
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Existing Documents List */}
                    <div className="space-y-2.5">
                      {selectedInstitute.compliance?.documents && selectedInstitute.compliance.documents.length > 0 ? (
                        selectedInstitute.compliance.documents.map((doc, idx) => (
                          <div
                            key={idx}
                            className="p-4 rounded-xl bg-slate-50/70 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50 transition"
                          >
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-slate-900 text-xs">{doc.documentType}</span>
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase border ${
                                    doc.verificationStatus === 'VERIFIED'
                                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                      : doc.verificationStatus === 'REJECTED'
                                      ? 'bg-red-50 text-red-700 border-red-200'
                                      : 'bg-amber-50 text-amber-700 border-amber-200'
                                  }`}
                                >
                                  {doc.verificationStatus || 'PENDING'}
                                </span>
                              </div>
                              {doc.documentNumber && (
                                <span className="text-[11px] text-slate-500 font-mono block">
                                  Ref Number: {doc.documentNumber}
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-3 shrink-0">
                              {doc.documentUrl ? (
                                <a
                                  href={doc.documentUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-indigo-600 hover:text-indigo-800 font-bold text-xs flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50/80 hover:bg-indigo-100 transition"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                  <span>Open File</span>
                                </a>
                              ) : (
                                <span className="text-[11px] text-slate-400">No URL</span>
                              )}

                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleUpdateDocStatus(idx, 'VERIFIED')}
                                  className="px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-xs border border-emerald-200 cursor-pointer transition"
                                >
                                  Verify
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleUpdateDocStatus(idx, 'REJECTED')}
                                  className="px-2.5 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 font-bold text-xs border border-red-200 cursor-pointer transition"
                                >
                                  Reject
                                </button>
                              </div>
                            </div>
                          </div>
                        ))
                      ) : selectedInstitute.compliance?.documentUrl ? (
                        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                          <div>
                            <span className="font-bold text-slate-900 block text-xs">
                              {selectedInstitute.compliance.documentType || 'Registration Certificate'}
                            </span>
                            <span className="text-[11px] text-slate-500 font-mono">
                              Reg: {selectedInstitute.compliance.registrationNumber || 'Submitted'}
                            </span>
                          </div>
                          <a
                            href={selectedInstitute.compliance.documentUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center gap-1.5"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>View Document</span>
                          </a>
                        </div>
                      ) : (
                        <div className="p-8 text-center text-slate-400 italic bg-white rounded-xl border border-dashed border-slate-200">
                          No compliance documents submitted for this institute yet. Click "+ Add Document" above to attach documents.
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: OVERVIEW & TENANT INFO */}
              {drawerTab === 'OVERVIEW' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
                      <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider">Enrolled Students</span>
                      <span className="text-2xl font-bold text-slate-900 font-heading mt-1 block">{selectedInstitute.stats?.students || 0}</span>
                      <span className="text-[11px] text-slate-500 mt-0.5 block">Active Student Profiles</span>
                    </div>
                    <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
                      <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider">Faculty & Teachers</span>
                      <span className="text-2xl font-bold text-slate-900 font-heading mt-1 block">{selectedInstitute.stats?.teachers || 0}</span>
                      <span className="text-[11px] text-slate-500 mt-0.5 block">Active Instructors</span>
                    </div>
                    <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
                      <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider">Created On</span>
                      <span className="text-sm font-bold text-slate-900 font-mono mt-1.5 block">
                        {selectedInstitute.createdAt ? new Date(selectedInstitute.createdAt).toLocaleDateString() : 'N/A'}
                      </span>
                      <span className="text-[11px] text-slate-500 mt-0.5 block">Onboarding Timestamp</span>
                    </div>
                  </div>

                  <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-4">
                    <span className="font-bold text-slate-900 block text-sm">Campus Communications & Address</span>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                        <span className="text-[10px] text-slate-500 uppercase font-bold block mb-1">Primary Admin Email</span>
                        <span className="font-semibold text-slate-900 font-mono text-xs">{selectedInstitute.contact?.email || 'N/A'}</span>
                      </div>
                      <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                        <span className="text-[10px] text-slate-500 uppercase font-bold block mb-1">Helpline Phone</span>
                        <span className="font-semibold text-slate-900 text-xs">{selectedInstitute.contact?.phone || 'Not provided'}</span>
                      </div>
                    </div>
                    {selectedInstitute.contact?.address && (
                      <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                        <span className="text-[10px] text-slate-500 uppercase font-bold block mb-1">Campus Physical Address</span>
                        <span className="font-semibold text-slate-900 text-xs">{selectedInstitute.contact.address}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Action Bar / Modal Footer */}
            <div className="p-4 sm:px-8 sm:py-4 border-t border-slate-200 bg-white flex items-center justify-between shrink-0">
              <div>
                {selectedInstitute.status === 'SUSPENDED' ? (
                  <button
                    type="button"
                    onClick={() => handleUpdateStatus(selectedInstitute._id, 'ACTIVE')}
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition cursor-pointer"
                  >
                    Reactivate Tenant License
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleUpdateStatus(selectedInstitute._id, 'SUSPENDED')}
                    className="px-5 py-2.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-bold text-xs transition cursor-pointer"
                  >
                    Suspend Tenant License
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setSelectedInstitute(null)}
                className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition cursor-pointer"
              >
                Close Drawer
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};
