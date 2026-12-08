import React, { useEffect, useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
  LifeBuoy,
  RefreshCw,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  AlertCircle,
  MessageSquare,
  Send,
  Building2,
  User,
  X,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  Edit3,
  Trash2,
} from 'lucide-react';
import { api } from '../../services/api.js';
import { TablePagination } from '../../components/common/TablePagination.js';

interface TicketMessage {
  _id?: string;
  senderId?: any;
  senderRole: string;
  message: string;
  createdAt: string;
}

interface SupportTicketItem {
  _id: string;
  ticketNumber: string;
  subject: string;
  description: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
  userId?: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  instituteId?: {
    _id: string;
    name: string;
    subdomain: string;
  };
  messages: TicketMessage[];
  createdAt: string;
  updatedAt: string;
}

export const SuperAdminTicketsPage: React.FC = () => {
  const [tickets, setTickets] = useState<SupportTicketItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED'>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<string>('ALL');

  // Pagination
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Selected ticket for thread modal
  const [selectedTicket, setSelectedTicket] = useState<SupportTicketItem | null>(null);
  const [replyMessage, setReplyMessage] = useState('');
  const [replyStatus, setReplyStatus] = useState<'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED'>('IN_PROGRESS');
  const [sendingReply, setSendingReply] = useState(false);
  const [replyFeedback, setReplyFeedback] = useState<string | null>(null);

  const fetchTickets = async () => {
    try {
      setRefreshing(true);
      const res = await api.get('/super-admin/tickets', {
        params: {
          page,
          limit,
          search: searchQuery.trim() || undefined,
          status: statusFilter === 'ALL' ? undefined : statusFilter,
          priority: priorityFilter === 'ALL' ? undefined : priorityFilter,
        },
      });
      const retrieved = res.data?.data?.tickets;
      setTickets(Array.isArray(retrieved) ? retrieved : []);
      if (res.data?.data?.pagination) {
        setTotalPages(res.data.data.pagination.totalPages || 1);
        setTotalCount(res.data.data.pagination.total || 0);
      } else {
        setTotalPages(1);
        setTotalCount(Array.isArray(retrieved) ? retrieved.length : 0);
      }
    } catch (err) {
      console.error('Error fetching support tickets:', err);
      setTickets([]);
      setTotalCount(0);
      setTotalPages(1);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, [page, limit, searchQuery, statusFilter, priorityFilter]);

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !replyMessage.trim()) return;

    try {
      setSendingReply(true);
      setReplyFeedback(null);
      const res = await api.post(`/super-admin/tickets/${selectedTicket._id}/reply`, {
        message: replyMessage.trim(),
        status: replyStatus,
      });

      const updated = res.data?.data?.ticket;
      if (updated) {
        setSelectedTicket(updated);
        setTickets((prev) => prev.map((t) => (t._id === updated._id ? updated : t)));
      } else {
        // Fallback local update
        const newMsg: TicketMessage = {
          senderRole: 'SUPER_ADMIN',
          message: replyMessage.trim(),
          createdAt: new Date().toISOString(),
        };
        const updatedTicket: SupportTicketItem = {
          ...selectedTicket,
          status: replyStatus,
          messages: [...(selectedTicket.messages || []), newMsg],
          updatedAt: new Date().toISOString(),
        };
        setSelectedTicket(updatedTicket);
        setTickets((prev) => prev.map((t) => (t._id === updatedTicket._id ? updatedTicket : t)));
      }
      setReplyMessage('');
      setReplyFeedback('Response dispatched successfully.');
    } catch (err: any) {
      console.error('Error replying to support ticket:', err);
      setReplyFeedback(err.response?.data?.message || 'Failed to dispatch ticket response.');
    } finally {
      setSendingReply(false);
    }
  };

  const handleDeleteTicket = async (ticketId: string, ticketNumber: string) => {
    if (!window.confirm(`Are you sure you want to delete ticket "${ticketNumber}"?`)) {
      return;
    }
    try {
      await api.delete(`/super-admin/tickets/${ticketId}`);
      setTickets((prev) => prev.filter((t) => t._id !== ticketId));
      setTotalCount((prev) => Math.max(0, prev - 1));
      if (selectedTicket?._id === ticketId) {
        setSelectedTicket(null);
      }
    } catch (err: any) {
      console.error('Error deleting ticket:', err);
      alert(err.response?.data?.message || 'Failed to delete support ticket.');
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'URGENT':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'HIGH':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'MEDIUM':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'OPEN':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'IN_PROGRESS':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'RESOLVED':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'CLOSED':
        return 'bg-slate-100 text-slate-600 border-slate-200';
      default:
        return 'bg-slate-100 text-slate-600 border-slate-200';
    }
  };

  return (
    <div className="space-y-4 sm:space-y-5 animate-fadeIn">
      {/* Metric / KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        <div className="bg-white p-3.5 sm:p-4 rounded-xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all group flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Tickets</span>
            <div className="text-base sm:text-lg font-bold text-slate-900 font-heading leading-tight group-hover:text-indigo-600 transition">
              {tickets.length}
            </div>
            <p className="text-[10px] text-slate-400">All registered inquiries</p>
          </div>
          <div className="p-2.5 rounded-lg bg-indigo-50 text-indigo-600 transition-transform group-hover:scale-110 shrink-0">
            <LifeBuoy className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-3.5 sm:p-4 rounded-xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all group flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Open Inquiries</span>
            <div className="text-base sm:text-lg font-bold text-blue-600 font-heading leading-tight">
              {tickets.filter((t) => t.status === 'OPEN').length}
            </div>
            <p className="text-[10px] text-blue-600 font-semibold">Requires initial response</p>
          </div>
          <div className="p-2.5 rounded-lg bg-blue-50 text-blue-600 transition-transform group-hover:scale-110 shrink-0">
            <AlertCircle className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-3.5 sm:p-4 rounded-xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all group flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">In Progress</span>
            <div className="text-base sm:text-lg font-bold text-amber-600 font-heading leading-tight">
              {tickets.filter((t) => t.status === 'IN_PROGRESS').length}
            </div>
            <p className="text-[10px] text-slate-400">Under engineering review</p>
          </div>
          <div className="p-2.5 rounded-lg bg-amber-50 text-amber-600 transition-transform group-hover:scale-110 shrink-0">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-3.5 sm:p-4 rounded-xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all group flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Resolved / Closed</span>
            <div className="text-base sm:text-lg font-bold text-emerald-600 font-heading leading-tight">
              {tickets.filter((t) => t.status === 'RESOLVED' || t.status === 'CLOSED').length}
            </div>
            <p className="text-[10px] text-emerald-600 font-semibold">100% SLA Satisfied</p>
          </div>
          <div className="p-2.5 rounded-lg bg-emerald-50 text-emerald-600 transition-transform group-hover:scale-110 shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Tickets Unified Card (Card Header + Filters Toolbar + Table View) */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
        {/* Card Header with Title, Count & Action */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 font-heading">
              Support Tickets & SLA Resolution
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Direct communication portal with tenant institute administrators, instructors, and priority platform support requests.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 self-start sm:self-auto">
            <button
              onClick={fetchTickets}
              disabled={refreshing}
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200/70 text-slate-700 text-xs font-semibold border border-slate-200/60 shadow-xs transition cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-slate-500 ${refreshing ? 'animate-spin' : ''}`} />
              <span>{refreshing ? 'Syncing...' : 'Sync Tickets'}</span>
            </button>
          </div>
        </div>

        {/* Filters Toolbar */}
        <div className="p-3.5 sm:p-4 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-slate-50/40">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search ticket #, subject, institute name, or email..."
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
                {(['ALL', 'OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'] as const).map((st) => (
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
                    {st === 'ALL' ? 'All' : st === 'IN_PROGRESS' ? 'In Progress' : st.charAt(0) + st.slice(1).toLowerCase()}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-xs text-slate-500 font-semibold">Priority:</span>
              <div className="flex items-center bg-slate-200/60 p-1 rounded-xl">
                {['ALL', 'URGENT', 'HIGH', 'MEDIUM', 'LOW'].map((pr) => (
                  <button
                    key={pr}
                    onClick={() => {
                      setPriorityFilter(pr);
                      setPage(1);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                      priorityFilter === pr ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    {pr === 'ALL' ? 'All' : pr.charAt(0) + pr.slice(1).toLowerCase()}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Tickets Table */}
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left border-collapse text-xs whitespace-nowrap min-w-full">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-2.5 px-4 sm:px-5 whitespace-nowrap">Ticket # & Date</th>
                <th className="py-2.5 px-4 sm:px-5 whitespace-nowrap">Subject & Description</th>
                <th className="py-2.5 px-4 sm:px-5 whitespace-nowrap">Tenant / Submitter</th>
                <th className="py-2.5 px-4 sm:px-5 whitespace-nowrap">Priority</th>
                <th className="py-2.5 px-4 sm:px-5 whitespace-nowrap">Status</th>
                <th className="py-2.5 px-4 sm:px-5 text-right whitespace-nowrap">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center whitespace-nowrap">
                    <RefreshCw className="w-7 h-7 text-indigo-600 animate-spin mx-auto mb-2" />
                    <p className="text-xs text-slate-400">Loading support tickets...</p>
                  </td>
                </tr>
              ) : tickets.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center whitespace-nowrap">
                    <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-3">
                      <LifeBuoy className="w-6 h-6" />
                    </div>
                    <h3 className="text-sm font-bold text-slate-800 font-heading">No Tickets Found</h3>
                    <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                      No support tickets matched your active filter or search criteria.
                    </p>
                  </td>
                </tr>
              ) : (
                tickets.map((t) => (
                  <tr key={t._id} className="hover:bg-slate-50/80 transition group">
                    {/* Ticket Number & Date */}
                    <td className="py-3 px-4 sm:px-5 whitespace-nowrap">
                      <span className="font-mono font-bold text-xs bg-indigo-50/80 border border-indigo-200/80 text-indigo-700 px-2.5 py-1 rounded-lg inline-block shadow-2xs">
                        {t.ticketNumber}
                      </span>
                      <span className="text-[11px] text-slate-400 block mt-1">
                        {new Date(t.createdAt).toLocaleDateString()}
                      </span>
                    </td>

                    {/* Subject & Description */}
                    <td className="py-3 px-4 sm:px-5 max-w-xs sm:max-w-sm whitespace-nowrap">
                      <span className="font-bold text-slate-900 block text-xs truncate font-heading">
                        {t.subject}
                      </span>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">{t.description}</p>
                    </td>

                    {/* Tenant / Submitter */}
                    <td className="py-3 px-4 sm:px-5 whitespace-nowrap">
                      <div className="flex flex-col">
                        <span className="font-semibold text-slate-800">
                          {t.instituteId ? t.instituteId.name : `${t.userId?.firstName || ''} ${t.userId?.lastName || ''}`.trim() || 'Tenant User'}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono mt-0.5">
                          {t.instituteId ? t.instituteId.subdomain : t.userId?.email}
                        </span>
                      </div>
                    </td>

                    {/* Priority */}
                    <td className="py-3 px-4 sm:px-5 whitespace-nowrap">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${getPriorityBadge(t.priority)}`}>
                        {t.priority}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="py-3 px-4 sm:px-5 whitespace-nowrap">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${getStatusBadge(t.status)}`}>
                        {t.status.replace('_', ' ')}
                      </span>
                    </td>

                    {/* Action */}
                    <td className="py-3 px-4 sm:px-5 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => {
                            setSelectedTicket(t);
                            setReplyStatus(t.status === 'RESOLVED' || t.status === 'CLOSED' ? t.status : 'RESOLVED');
                            setReplyFeedback(null);
                          }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition cursor-pointer"
                          title="Edit Status / Reply"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteTicket(t._id, t.ticketNumber)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                          title="Delete Ticket"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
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
          itemName="tickets"
          isLoading={loading}
        />

      </div>

      {/* Reply & Thread Modal */}
      {selectedTicket && createPortal(
        <div className="fixed inset-0 z-[9999] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-5 sm:p-6 shadow-2xl space-y-6 animate-scaleUp my-auto max-h-[90vh] flex flex-col border border-slate-100 overflow-hidden">
            {/* Header */}
            <div className="flex items-start justify-between border-b border-slate-100 pb-4 shrink-0">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-xs text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-lg border border-indigo-200">
                    {selectedTicket.ticketNumber}
                  </span>
                  <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${getPriorityBadge(selectedTicket.priority)}`}>
                    {selectedTicket.priority}
                  </span>
                </div>
                <h3 className="font-bold text-slate-900 text-base font-heading">{selectedTicket.subject}</h3>
                <p className="text-xs text-slate-500">
                  By {selectedTicket.userId?.firstName} {selectedTicket.userId?.lastName} ({selectedTicket.userId?.email})
                  {selectedTicket.instituteId && ` • ${selectedTicket.instituteId.name}`}
                </p>
              </div>

              <button
                onClick={() => setSelectedTicket(null)}
                className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-600 cursor-pointer transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Conversation Messages Thread */}
            <div className="overflow-y-auto space-y-4 pr-2 flex-1 text-xs">
              {/* Initial Description */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Initial Issue Description</span>
                <p className="text-slate-800 leading-relaxed">{selectedTicket.description}</p>
                <span className="text-[10px] text-slate-400 block pt-1 font-mono">
                  {new Date(selectedTicket.createdAt).toLocaleString()}
                </span>
              </div>

              {/* Thread Messages */}
              {selectedTicket.messages && selectedTicket.messages.map((msg, i) => {
                const isAdmin = msg.senderRole === 'SUPER_ADMIN';
                return (
                  <div
                    key={i}
                    className={`flex flex-col ${isAdmin ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`p-4 rounded-2xl max-w-[85%] space-y-1 ${
                        isAdmin
                          ? 'bg-indigo-600 text-white rounded-br-xs shadow-xs'
                          : 'bg-slate-100 text-slate-900 rounded-bl-xs'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-[10px] font-bold uppercase tracking-wider ${isAdmin ? 'text-indigo-200' : 'text-slate-500'}`}>
                          {isAdmin ? 'Platform Super Admin' : 'Submitter'}
                        </span>
                      </div>
                      <p className="leading-relaxed">{msg.message}</p>
                      <span className={`text-[10px] block font-mono ${isAdmin ? 'text-indigo-200' : 'text-slate-400'}`}>
                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Reply Form */}
            <form onSubmit={handleSendReply} className="border-t border-slate-100 pt-4 space-y-3 shrink-0">
              {replyFeedback && (
                <div className="p-3 rounded-xl bg-indigo-50 text-indigo-700 text-xs font-semibold">
                  {replyFeedback}
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <div className="flex-1">
                  <textarea
                    rows={2}
                    placeholder="Type official response to tenant admin..."
                    value={replyMessage}
                    onChange={(e) => setReplyMessage(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden focus:border-indigo-500 focus:bg-white resize-none transition"
                    required
                  />
                </div>

                <div className="flex flex-col gap-2 shrink-0">
                  <select
                    value={replyStatus}
                    onChange={(e) => setReplyStatus(e.target.value as any)}
                    className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-hidden focus:border-indigo-500 bg-white"
                  >
                    <option value="IN_PROGRESS">Status: In Progress</option>
                    <option value="RESOLVED">Status: Resolved</option>
                    <option value="CLOSED">Status: Closed</option>
                    <option value="OPEN">Status: Open</option>
                  </select>

                  <button
                    type="submit"
                    disabled={sendingReply || !replyMessage.trim()}
                    className="flex items-center justify-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/20 transition disabled:opacity-50 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{sendingReply ? 'Sending...' : 'Send Reply'}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};
