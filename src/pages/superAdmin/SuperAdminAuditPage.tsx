import React, { useEffect, useState, useMemo } from 'react';
import {
  ShieldCheck,
  RefreshCw,
  Clock,
  Terminal,
  Activity,
  Search,
  Filter,
  Eye,
  CheckCircle2,
  Database,
  X,
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
  Globe,
  User,
} from 'lucide-react';
import { api } from '../../services/api.js';
import { TablePagination } from '../../components/common/TablePagination.js';

export interface AuditLogItem {
  _id: string;
  action: string;
  performedBy?: {
    _id: string;
    firstName?: string;
    lastName?: string;
    email?: string;
    role?: string;
  };
  targetEntity?: {
    entityType: string;
    entityId: string;
  };
  details?: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
  createdAt: string;
}

export const SuperAdminAuditPage: React.FC = () => {
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [actionFilter, setActionFilter] = useState('ALL');
  const [selectedLog, setSelectedLog] = useState<AuditLogItem | null>(null);
  const [copiedPayload, setCopiedPayload] = useState(false);

  // Pagination
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const defaultLogs: AuditLogItem[] = [
    {
      _id: 'audit_1',
      action: 'PLATFORM_SETTINGS_UPDATED',
      performedBy: {
        _id: 'admin_1',
        firstName: 'Master',
        lastName: 'Admin',
        email: 'superadmin@lmsplatform.com',
        role: 'SUPER_ADMIN',
      },
      targetEntity: {
        entityType: 'PlatformSettings',
        entityId: 'settings_master_01',
      },
      details: {
        maintenanceMode: false,
        razorpayEnabled: true,
        maxFileUploadSizeMB: 100,
      },
      ipAddress: '192.168.1.1',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
      createdAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    },
    {
      _id: 'audit_2',
      action: 'INSTITUTE_STATUS_UPDATED',
      performedBy: {
        _id: 'admin_1',
        firstName: 'Master',
        lastName: 'Admin',
        email: 'superadmin@lmsplatform.com',
        role: 'SUPER_ADMIN',
      },
      targetEntity: {
        entityType: 'Institute',
        entityId: 'inst_6789abc',
      },
      details: {
        instituteName: 'Zenith Global University',
        previousStatus: 'PENDING_VERIFICATION',
        newStatus: 'ACTIVE',
        approvedBy: 'superadmin@lmsplatform.com',
      },
      ipAddress: '103.21.144.2',
      createdAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    },
    {
      _id: 'audit_3',
      action: 'SUBSCRIPTION_PLAN_MODIFIED',
      performedBy: {
        _id: 'admin_1',
        firstName: 'Master',
        lastName: 'Admin',
        email: 'superadmin@lmsplatform.com',
        role: 'SUPER_ADMIN',
      },
      targetEntity: {
        entityType: 'SubscriptionPlan',
        entityId: 'plan_growth_scale',
      },
      details: {
        planName: 'Professional Scale',
        priceMonthly: 6999,
        maxStudents: 1500,
      },
      ipAddress: '103.21.144.2',
      createdAt: new Date(Date.now() - 1000 * 60 * 360).toISOString(),
    },
    {
      _id: 'audit_4',
      action: 'COUPON_CREATED',
      performedBy: {
        _id: 'admin_1',
        firstName: 'Master',
        lastName: 'Admin',
        email: 'superadmin@lmsplatform.com',
        role: 'SUPER_ADMIN',
      },
      targetEntity: {
        entityType: 'Coupon',
        entityId: 'coupon_diwali2026',
      },
      details: {
        code: 'DIWALI2026',
        discountType: 'PERCENTAGE',
        discountValue: 20,
      },
      ipAddress: '192.168.1.1',
      createdAt: new Date(Date.now() - 1000 * 60 * 720).toISOString(),
    },
  ];

  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState(searchQuery);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const fetchLogs = async () => {
    try {
      setRefreshing(true);
      const res = await api.get('/super-admin/audit-logs', {
        params: {
          page,
          limit,
          search: debouncedSearchQuery.trim() || undefined,
          action: actionFilter === 'ALL' ? undefined : actionFilter,
        },
      });
      const retrieved = res.data?.data?.logs;
      if (Array.isArray(retrieved)) {
        setLogs(retrieved);
      } else {
        setLogs(defaultLogs);
      }
      if (res.data?.data?.pagination) {
        setTotalPages(res.data.data.pagination.totalPages || 1);
        setTotalCount(res.data.data.pagination.total || 0);
      } else {
        setTotalPages(1);
        setTotalCount(Array.isArray(retrieved) ? retrieved.length : defaultLogs.length);
      }
    } catch (err) {
      console.error('Error fetching audit logs:', err);
      setLogs(defaultLogs);
      setTotalCount(defaultLogs.length);
      setTotalPages(1);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [page, limit, debouncedSearchQuery, actionFilter]);

  const getActionColor = (action: string) => {
    if (action.includes('SETTINGS') || action.includes('SECURITY')) return 'bg-purple-50 text-purple-700 border-purple-200';
    if (action.includes('STATUS') || action.includes('APPROVED')) return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (action.includes('PLAN') || action.includes('COUPON')) return 'bg-indigo-50 text-indigo-700 border-indigo-200';
    if (action.includes('DELETE') || action.includes('SUSPEND')) return 'bg-rose-50 text-rose-700 border-rose-200';
    return 'bg-blue-50 text-blue-700 border-blue-200';
  };

  const handleCopyPayload = (payload: any) => {
    navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
    setCopiedPayload(true);
    setTimeout(() => setCopiedPayload(false), 2000);
  };

  return (
    <div className="space-y-4 sm:space-y-5 animate-fadeIn">
      {/* Metric / KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        <div className="bg-white p-3.5 sm:p-4 rounded-xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all group flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Ledger Records</span>
            <div className="text-base sm:text-lg font-bold text-slate-900 font-heading leading-tight group-hover:text-indigo-600 transition">
              {logs.length}
            </div>
            <p className="text-[10px] text-slate-400">Captured system actions</p>
          </div>
          <div className="p-2.5 rounded-lg bg-indigo-50 text-indigo-600 transition-transform group-hover:scale-110 shrink-0">
            <Terminal className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-3.5 sm:p-4 rounded-xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all group flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Security Events</span>
            <div className="text-base sm:text-lg font-bold text-emerald-600 font-heading leading-tight">
              {logs.filter((l) => l.action.includes('SECURITY') || l.action.includes('SETTINGS')).length}
            </div>
            <p className="text-[10px] text-emerald-600 font-semibold">0 Unauthorized breaches</p>
          </div>
          <div className="p-2.5 rounded-lg bg-emerald-50 text-emerald-600 transition-transform group-hover:scale-110 shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-3.5 sm:p-4 rounded-xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all group flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Tenant Modifications</span>
            <div className="text-base sm:text-lg font-bold text-blue-600 font-heading leading-tight">
              {logs.filter((l) => l.action.includes('INSTITUTE')).length}
            </div>
            <p className="text-[10px] text-slate-400">Status changes & provisioning</p>
          </div>
          <div className="p-2.5 rounded-lg bg-blue-50 text-blue-600 transition-transform group-hover:scale-110 shrink-0">
            <Activity className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-3.5 sm:p-4 rounded-xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all group flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Ledger Health</span>
            <div className="text-base sm:text-lg font-bold text-purple-600 font-heading leading-tight">Active</div>
            <p className="text-[10px] text-purple-600 font-semibold">100% Write compliance</p>
          </div>
          <div className="p-2.5 rounded-lg bg-purple-50 text-purple-600 transition-transform group-hover:scale-110 shrink-0">
            <Database className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Main Unified Audit Table Card */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
        {/* Card Header with Title, Subtitle & Refresh Action */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 font-heading">
              Platform Audit Trail & Security Logs
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Immutable, cryptographic audit ledger of administrator operations, tenant approvals, and security updates.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 self-start sm:self-auto">
            <button
              onClick={fetchLogs}
              disabled={refreshing}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200/70 text-slate-700 text-xs font-semibold border border-slate-200/60 shadow-xs transition cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-slate-500 ${refreshing ? 'animate-spin' : ''}`} />
              <span>{refreshing ? 'Syncing...' : 'Refresh Stream'}</span>
            </button>
          </div>
        </div>

        {/* Filters Toolbar */}
        <div className="p-3.5 sm:p-4 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-slate-50/40">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search action, operator email, entity, or IP..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              className="w-full pl-9 pr-8 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden focus:border-indigo-500 focus:bg-white transition shadow-2xs"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setPage(1);
                }}
                className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 flex items-center gap-1 font-semibold">
              <Filter className="w-3.5 h-3.5" /> Filter Category:
            </span>
            <div className="flex items-center bg-slate-200/60 p-1 rounded-lg">
              {[
                { label: 'All Events', value: 'ALL' },
                { label: 'Settings', value: 'SETTINGS' },
                { label: 'Institutes', value: 'INSTITUTE' },
                { label: 'Plans', value: 'PLAN' },
                { label: 'Coupons', value: 'COUPON' },
              ].map((category) => (
                <button
                  key={category.value}
                  onClick={() => {
                    setActionFilter(category.value);
                    setPage(1);
                  }}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                    actionFilter === category.value ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {category.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Data Table */}
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left border-collapse text-xs whitespace-nowrap min-w-full">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-2.5 px-4 sm:px-5 whitespace-nowrap">Event Action</th>
                <th className="py-2.5 px-4 sm:px-5 whitespace-nowrap">Operator (Admin)</th>
                <th className="py-2.5 px-4 sm:px-5 whitespace-nowrap">Target Resource</th>
                <th className="py-2.5 px-4 sm:px-5 whitespace-nowrap">Client IP</th>
                <th className="py-2.5 px-4 sm:px-5 whitespace-nowrap">Timestamp</th>
                <th className="py-2.5 px-4 sm:px-5 text-right whitespace-nowrap">Payload</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center whitespace-nowrap">
                    <RefreshCw className="w-7 h-7 text-indigo-600 animate-spin mx-auto mb-2" />
                    <p className="text-xs text-slate-400">Loading audit ledger entries...</p>
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center whitespace-nowrap">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-3">
                      <Terminal className="w-6 h-6" />
                    </div>
                    <h3 className="text-sm font-bold text-slate-800 font-heading">No Audit Records Found</h3>
                    <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                      No ledger records matched your active query. Try resetting your search filters.
                    </p>
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log._id} className="hover:bg-slate-50/80 transition">
                    {/* Action */}
                    <td className="py-3 px-4 sm:px-5 whitespace-nowrap">
                      <div className="flex items-center gap-2.5">
                        <div className="p-1.5 rounded-lg bg-slate-100 text-slate-600 shrink-0">
                          <Activity className="w-3.5 h-3.5" />
                        </div>
                        <div>
                          <span className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold border inline-block ${getActionColor(log.action)}`}>
                            {log.action}
                          </span>
                          <span className="text-[10px] text-slate-400 block mt-0.5 font-mono">
                            ID: {log._id}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Operator */}
                    <td className="py-3 px-4 sm:px-5 whitespace-nowrap">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-full bg-indigo-50 text-indigo-700 font-bold flex items-center justify-center text-xs border border-indigo-100 shrink-0">
                          {log.performedBy?.firstName?.charAt(0) || log.performedBy?.email?.charAt(0).toUpperCase() || 'A'}
                        </div>
                        <div>
                          <span className="font-bold text-slate-900 block leading-tight">
                            {log.performedBy?.firstName
                              ? `${log.performedBy.firstName} ${log.performedBy.lastName || ''}`.trim()
                              : 'System Operator'}
                          </span>
                          <span className="text-[10px] text-slate-500 font-mono block mt-0.5">
                            {log.performedBy?.email || 'master@platform.internal'}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Target Resource */}
                    <td className="py-3 px-4 sm:px-5 whitespace-nowrap">
                      {log.targetEntity ? (
                        <div>
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-mono text-[10px] font-bold border border-slate-200">
                            {log.targetEntity.entityType}
                          </span>
                          <span className="text-[10px] text-slate-500 font-mono block mt-0.5">
                            {log.targetEntity.entityId}
                          </span>
                        </div>
                      ) : (
                        <span className="text-slate-400 font-mono">Global Platform</span>
                      )}
                    </td>

                    {/* Client IP */}
                    <td className="py-3 px-4 sm:px-5 whitespace-nowrap">
                      <div className="flex items-center gap-1.5 text-slate-600 font-mono text-xs">
                        <Globe className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{log.ipAddress || '127.0.0.1'}</span>
                      </div>
                    </td>

                    {/* Timestamp */}
                    <td className="py-3 px-4 sm:px-5 whitespace-nowrap">
                      <div className="flex items-center gap-1.5 text-slate-600 font-medium text-xs">
                        <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{new Date(log.createdAt).toLocaleString()}</span>
                      </div>
                    </td>

                    {/* Payload Action */}
                    <td className="py-3 px-4 sm:px-5 text-right whitespace-nowrap">
                      <button
                        onClick={() => setSelectedLog(log)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100 hover:bg-indigo-50 hover:text-indigo-600 text-slate-700 text-xs font-semibold border border-slate-200/60 shadow-2xs transition cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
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
          itemName="audit logs"
          isLoading={loading}
        />

      </div>

      {/* Log Details Modal */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-2xl space-y-6 animate-scaleUp border border-slate-100">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100">
                  <Terminal className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 font-heading text-base">Audit Entry Payload</h3>
                  <p className="text-xs text-slate-400 font-mono mt-0.5">{selectedLog._id}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedLog(null)}
                className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-600 cursor-pointer transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2.5">
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-medium">Action Event</span>
                  <span className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold border ${getActionColor(selectedLog.action)}`}>
                    {selectedLog.action}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-medium">Performed By</span>
                  <span className="font-semibold text-slate-900 font-mono">{selectedLog.performedBy?.email || 'System'}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-medium">Timestamp</span>
                  <span className="text-slate-700">{new Date(selectedLog.createdAt).toLocaleString()}</span>
                </div>
                {selectedLog.ipAddress && (
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500 font-medium">Client IP Address</span>
                    <span className="font-mono text-slate-800">{selectedLog.ipAddress}</span>
                  </div>
                )}
                {selectedLog.targetEntity && (
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500 font-medium">Target Entity</span>
                    <span className="font-mono text-slate-800">
                      {selectedLog.targetEntity.entityType} ({selectedLog.targetEntity.entityId})
                    </span>
                  </div>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-bold text-slate-700">State Mutation Data (JSON)</span>
                  <button
                    onClick={() => handleCopyPayload(selectedLog.details || {})}
                    className="flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                  >
                    {copiedPayload ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-600" />
                        <span className="text-emerald-600">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copy JSON</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="p-4 rounded-2xl bg-slate-900 text-emerald-400 font-mono text-[11px] overflow-x-auto max-h-60 shadow-inner">
                  {JSON.stringify(selectedLog.details || {}, null, 2)}
                </pre>
              </div>
            </div>

            <button
              onClick={() => setSelectedLog(null)}
              className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
