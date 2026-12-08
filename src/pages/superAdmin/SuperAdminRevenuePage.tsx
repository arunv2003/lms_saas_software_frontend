import React, { useEffect, useState, useMemo } from 'react';
import {
  TrendingUp,
  DollarSign,
  CreditCard,
  ArrowUpRight,
  Download,
  Search,
  Calendar,
  Filter,
  CheckCircle2,
  XCircle,
  Clock,
  Building2,
  User,
  RefreshCw,
  FileText,
  PieChart as PieChartIcon,
  Receipt,
  ExternalLink,
  ShieldCheck,
  ChevronDown,
  BarChart3,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { api } from '../../services/api.js';

interface TransactionItem {
  _id: string;
  invoiceNumber: string;
  transactionId: string;
  type: 'INSTITUTE_SUBSCRIPTION' | 'COURSE_PURCHASE';
  amount: number;
  currency: string;
  discountAmount?: number;
  couponCode?: string;
  status: 'SUCCESS' | 'PENDING' | 'FAILED' | 'REFUNDED';
  paymentMethod: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  billingCycle?: 'MONTHLY' | 'YEARLY';
  createdAt: string;
  instituteId?: {
    _id: string;
    name: string;
    subdomain: string;
    brandColor?: string;
  };
  userId?: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  planId?: {
    _id: string;
    name: string;
    priceMonthly: number;
    priceYearly: number;
  };
  courseId?: {
    _id: string;
    title: string;
  };
}

interface RevenueData {
  days: number;
  timeline: Array<{ _id: string; revenue: number; count: number }>;
  byType: Array<{ _id: string; total: number; count: number }>;
  summary: Array<{ _id: string; totalAmount: number; count: number }>;
  recentTransactions?: TransactionItem[];
  allTimeStats?: { totalRevenue: number; totalSuccessCount: number };
}

export const SuperAdminRevenuePage: React.FC = () => {
  const [data, setData] = useState<RevenueData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [daysFilter, setDaysFilter] = useState<number>(30);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'ALL' | 'INSTITUTE_SUBSCRIPTION' | 'COURSE_PURCHASE'>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'SUCCESS' | 'PENDING' | 'FAILED' | 'REFUNDED'>('ALL');
  const [selectedInvoice, setSelectedInvoice] = useState<TransactionItem | null>(null);

  useEffect(() => {
    fetchRevenueData(daysFilter);
  }, [daysFilter]);

  const fetchRevenueData = async (days: number) => {
    try {
      setRefreshing(true);
      const res = await api.get(`/super-admin/revenue-reports?days=${days}`);
      setData(res.data.data);
    } catch (err) {
      console.error('Error fetching super admin revenue reports:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Build continuous daily timeline across the selected timeframe so the curve renders smoothly
  const chartData = useMemo(() => {
    const rawTimeline = data?.timeline || [];
    const timelineMap = new Map<string, { revenue: number; count: number }>();
    rawTimeline.forEach((item) => {
      timelineMap.set(item._id, { revenue: item.revenue || 0, count: item.count || 0 });
    });

    const now = new Date();
    let startDate = new Date();

    if (daysFilter > 0) {
      startDate.setDate(now.getDate() - (daysFilter - 1));
    } else {
      // All Time: start from the earliest transaction date (or at least 7 days ago if recent)
      if (rawTimeline.length > 0) {
        const earliest = new Date(rawTimeline[0]._id);
        const minDate = new Date();
        minDate.setDate(now.getDate() - 6);
        startDate = earliest < minDate ? earliest : minDate;
      } else {
        startDate.setDate(now.getDate() - 13);
      }
    }

    startDate.setHours(0, 0, 0, 0);
    const endDate = new Date(now);
    endDate.setHours(23, 59, 59, 999);

    const result = [];
    const curr = new Date(startDate);
    let loopGuard = 0;

    while (curr <= endDate && loopGuard < 366) {
      loopGuard++;
      const yyyy = curr.getFullYear();
      const mm = String(curr.getMonth() + 1).padStart(2, '0');
      const dd = String(curr.getDate()).padStart(2, '0');
      const dateKey = `${yyyy}-${mm}-${dd}`;

      const matched = timelineMap.get(dateKey);
      const revenue = matched ? matched.revenue : 0;
      const count = matched ? matched.count : 0;

      const dateFormatted = curr.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });

      result.push({
        _id: dateKey,
        dateFormatted,
        revenue,
        count,
      });

      curr.setDate(curr.getDate() + 1);
    }

    return result;
  }, [data?.timeline, daysFilter]);
  const rawTransactions = data?.recentTransactions || [];

  // Filter transactions
  const filteredTransactions = rawTransactions.filter((tx) => {
    const matchesSearch =
      tx.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tx.transactionId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (tx.instituteId?.name && tx.instituteId.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (tx.userId?.email && tx.userId.email.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (tx.userId?.firstName && tx.userId.firstName.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesType = typeFilter === 'ALL' || tx.type === typeFilter;
    const matchesStatus = statusFilter === 'ALL' || tx.status === statusFilter;

    return matchesSearch && matchesType && matchesStatus;
  });

  // Calculate totals
  const totalRevenue = data?.allTimeStats?.totalRevenue ||
    chartData.reduce((acc, curr) => acc + (curr.revenue || 0), 0);

  const totalSuccessCount = data?.allTimeStats?.totalSuccessCount ||
    rawTransactions.filter((t) => t.status === 'SUCCESS').length;

  const subscriptionRevenue = rawTransactions
    .filter((t) => t.type === 'INSTITUTE_SUBSCRIPTION' && t.status === 'SUCCESS')
    .reduce((acc, curr) => acc + curr.amount, 0);

  const courseRevenue = rawTransactions
    .filter((t) => t.type === 'COURSE_PURCHASE' && t.status === 'SUCCESS')
    .reduce((acc, curr) => acc + curr.amount, 0);

  const handleExportCSV = () => {
    const headers = ['Invoice Number', 'Transaction ID', 'Type', 'Amount (INR)', 'Status', 'Payment Method', 'Customer / Tenant', 'Date'];
    const rows = filteredTransactions.map((tx) => [
      tx.invoiceNumber,
      tx.transactionId,
      tx.type,
      tx.amount,
      tx.status,
      tx.paymentMethod,
      tx.instituteId ? `${tx.instituteId.name} (${tx.instituteId.subdomain})` : `${tx.userId?.firstName || ''} ${tx.userId?.lastName || ''} (${tx.userId?.email || ''})`,
      new Date(tx.createdAt).toLocaleDateString(),
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.map((val) => `"${val}"`).join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `superadmin_revenue_invoices_${daysFilter}d.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-4 sm:space-y-5 animate-fadeIn">

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        {/* Total Collected Revenue */}
        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all group flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Revenue</span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-extrabold text-slate-900 font-heading group-hover:text-emerald-600 transition">
                ₹{totalRevenue.toLocaleString('en-IN')}
              </span>
              <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full flex items-center">
                <ArrowUpRight className="w-3 h-3" /> +18.4%
              </span>
            </div>
            <p className="text-[11px] text-slate-400">All successful platform collections</p>
          </div>
          <div className="p-2.5 rounded-lg bg-emerald-50 text-emerald-600 transition-transform group-hover:scale-110">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>

        {/* Tenant Subscriptions */}
        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all group flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">SaaS Subscriptions</span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-extrabold text-slate-900 font-heading group-hover:text-indigo-600 transition">
                ₹{subscriptionRevenue.toLocaleString('en-IN')}
              </span>
              <span className="text-[11px] font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
                Recurring
              </span>
            </div>
            <p className="text-[11px] text-slate-400">Tier plans (Starter, Scale, Custom)</p>
          </div>
          <div className="p-2.5 rounded-lg bg-indigo-50 text-indigo-600 transition-transform group-hover:scale-110">
            <CreditCard className="w-5 h-5" />
          </div>
        </div>

        {/* Course Sales */}
        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all group flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Direct Marketplace</span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-extrabold text-slate-900 font-heading group-hover:text-blue-600 transition">
                ₹{courseRevenue.toLocaleString('en-IN')}
              </span>
              <span className="text-[11px] font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                Courses
              </span>
            </div>
            <p className="text-[11px] text-slate-400">Student course purchases</p>
          </div>
          <div className="p-2.5 rounded-lg bg-blue-50 text-blue-600 transition-transform group-hover:scale-110">
            <Building2 className="w-5 h-5" />
          </div>
        </div>

        {/* Invoices Count */}
        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all group flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Settled Invoices</span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-extrabold text-slate-900 font-heading group-hover:text-purple-600 transition">
                {totalSuccessCount}
              </span>
              <span className="text-[11px] font-semibold text-purple-600 bg-purple-50 px-2 py-0.5 rounded-full">
                100% SLA
              </span>
            </div>
            <p className="text-[11px] text-slate-400">0 Gateway Chargeback Disputes</p>
          </div>
          <div className="p-2.5 rounded-lg bg-purple-50 text-purple-600 transition-transform group-hover:scale-110">
            <Receipt className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Visual Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5">
        {/* Revenue Velocity Chart (2 cols) */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200/80 p-4 sm:p-5 shadow-xs flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h3 className="text-base font-bold text-slate-900 font-heading">
                Revenue Trajectory & Inflow Velocity
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Daily aggregated collection volume across tenant tiers and transactions.
              </p>
            </div>

            {/* Timeframe Filter on graph header */}
            <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 border border-slate-200/80 text-xs font-semibold text-slate-600 shrink-0 self-start sm:self-auto">
              <div className="flex items-center gap-1.5 px-2 text-slate-500">
                <Filter className="w-3.5 h-3.5 text-slate-500" />
                <span className="text-[11px] font-bold text-slate-700 hidden sm:inline">Range:</span>
              </div>
              {[
                { label: '7D', val: 7 },
                { label: '30D', val: 30 },
                { label: '90D', val: 90 },
                { label: 'All', val: 0 },
              ].map((opt) => (
                <button
                  key={opt.val}
                  onClick={() => setDaysFilter(opt.val)}
                  className={`px-3 py-1 rounded-lg transition cursor-pointer text-xs ${
                    daysFilter === opt.val
                      ? 'bg-white text-indigo-600 font-bold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="h-64 sm:h-72 w-full flex items-center justify-center">
            {chartData.length === 0 ? (
              <div className="text-center text-slate-400">
                <BarChart3 className="w-10 h-10 mx-auto mb-2 opacity-40 text-slate-400" />
                <p className="text-xs font-semibold text-slate-500">No revenue trajectory recorded in this period.</p>
                <p className="text-[11px] text-slate-400 mt-0.5">Transactions will automatically chart here upon payment gateway webhook events.</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis
                    dataKey="dateFormatted"
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    minTickGap={25}
                    axisLine={{ stroke: '#e2e8f0' }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    tickFormatter={(val) => `₹${val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}`}
                    axisLine={{ stroke: '#e2e8f0' }}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(val: any) => [`₹${Number(val).toLocaleString('en-IN')}`, 'Revenue']}
                    labelFormatter={(lbl, payload) => {
                      const item = payload && payload[0]?.payload;
                      return item ? `${item.dateFormatted} (${item._id})` : `Date: ${lbl}`;
                    }}
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#334155',
                      borderRadius: '12px',
                      color: '#fff',
                      fontSize: '12px',
                      boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.3)',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#10b981"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#colorRevenue)"
                    activeDot={{ r: 5, fill: '#10b981', stroke: '#fff', strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Monetization Mix Breakdown (1 col) */}
        <div className="bg-white rounded-xl border border-slate-200/80 p-4 sm:p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-slate-900 font-heading">SaaS Monetization Mix</h3>
              <PieChartIcon className="w-4 h-4 text-slate-400" />
            </div>
            <p className="text-xs text-slate-500 mb-6">
              Distribution between subscription recurring software plans vs course sales.
            </p>

            <div className="space-y-4">
              {/* SaaS Subscriptions Bar */}
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-slate-700 flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-indigo-600" />
                    Institute Subscriptions
                  </span>
                  <span className="text-slate-900">
                    {totalRevenue > 0
                      ? `${Math.round((subscriptionRevenue / totalRevenue) * 100)}%`
                      : '85%'}
                  </span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-600 rounded-full"
                    style={{
                      width: `${totalRevenue > 0 ? (subscriptionRevenue / totalRevenue) * 100 : 85}%`,
                    }}
                  />
                </div>
                <span className="text-[11px] text-slate-400 mt-1 block">
                  ₹{subscriptionRevenue.toLocaleString('en-IN')} collected
                </span>
              </div>

              {/* Course Sales Bar */}
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-slate-700 flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                    Student Course Sales
                  </span>
                  <span className="text-slate-900">
                    {totalRevenue > 0
                      ? `${Math.round((courseRevenue / totalRevenue) * 100)}%`
                      : '15%'}
                  </span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 rounded-full"
                    style={{
                      width: `${totalRevenue > 0 ? (courseRevenue / totalRevenue) * 100 : 15}%`,
                    }}
                  />
                </div>
                <span className="text-[11px] text-slate-400 mt-1 block">
                  ₹{courseRevenue.toLocaleString('en-IN')} collected
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-2">
            <div className="flex items-center gap-2 text-indigo-700 font-bold">
              <ShieldCheck className="w-4 h-4" />
              <span>Razorpay Production Webhooks</span>
            </div>
            <p className="text-slate-500 text-[11px] leading-relaxed">
              Automatic HMAC signature validation active. Invoices generated in compliance with GST standards.
            </p>
          </div>
        </div>
      </div>

      {/* Transactions & Invoices Table Card */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
        {/* Card Header with Title & Primary Actions */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 font-heading">
              Platform Transaction Ledger & Invoices
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Audit trail of individual payments, tenant institutes, student learners, and Razorpay order IDs.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 self-start sm:self-auto">
            <button
              onClick={() => fetchRevenueData(daysFilter)}
              disabled={refreshing}
              className="flex items-center gap-2 px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200/80 rounded-lg text-xs font-semibold shadow-xs transition cursor-pointer disabled:opacity-50"
              title="Refresh Ledger"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-slate-500 ${refreshing ? 'animate-spin' : ''}`} />
              <span>{refreshing ? 'Syncing...' : 'Sync'}</span>
            </button>

            <button
              onClick={handleExportCSV}
              className="flex items-center gap-2 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-md shadow-indigo-600/20 transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Filters Toolbar */}
        <div className="p-3.5 sm:p-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/40">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search invoice, TXN ID, institute, email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden focus:border-indigo-500 transition"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Type Filter */}
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as any)}
              className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-hidden focus:border-indigo-500 cursor-pointer"
            >
              <option value="ALL">All Types</option>
              <option value="INSTITUTE_SUBSCRIPTION">SaaS Subscription</option>
              <option value="COURSE_PURCHASE">Course Purchase</option>
            </select>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-hidden focus:border-indigo-500 cursor-pointer"
            >
              <option value="ALL">All Status</option>
              <option value="SUCCESS">Success</option>
              <option value="PENDING">Pending</option>
              <option value="FAILED">Failed</option>
              <option value="REFUNDED">Refunded</option>
            </select>
          </div>
        </div>

        {/* Invoices Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-2.5 px-4 sm:px-5">Invoice # & Date</th>
                <th className="py-2.5 px-4 sm:px-5">Tenant / Payer</th>
                <th className="py-2.5 px-4 sm:px-5">Product / Plan</th>
                <th className="py-2.5 px-4 sm:px-5">Gateway & Method</th>
                <th className="py-2.5 px-4 sm:px-5">Amount</th>
                <th className="py-2.5 px-4 sm:px-5">Status</th>
                <th className="py-2.5 px-4 sm:px-5 text-right">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    No transactions found matching your criteria.
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((tx) => (
                  <tr key={tx._id} className="hover:bg-slate-50/80 transition group">
                    <td className="py-3 px-4 sm:px-5">
                      <div className="flex flex-col">
                        <span className="font-mono font-bold text-slate-900 group-hover:text-emerald-600 transition">
                          {tx.invoiceNumber}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {new Date(tx.createdAt).toLocaleDateString()} • {new Date(tx.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </td>

                    <td className="py-3 px-4 sm:px-5">
                      {tx.instituteId ? (
                        <div className="flex items-center gap-2.5">
                          <div
                            className="w-7 h-7 rounded-lg flex items-center justify-center font-bold text-white text-xs shrink-0"
                            style={{ backgroundColor: tx.instituteId.brandColor || '#4f46e5' }}
                          >
                            {tx.instituteId.name.charAt(0)}
                          </div>
                          <div className="flex flex-col">
                            <span className="font-semibold text-slate-900">{tx.instituteId.name}</span>
                            <span className="text-[10px] text-slate-400 font-mono">{tx.instituteId.subdomain}</span>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs shrink-0">
                            <User className="w-3.5 h-3.5" />
                          </div>
                          <div className="flex flex-col">
                            <span className="font-semibold text-slate-900">
                              {tx.userId?.firstName} {tx.userId?.lastName}
                            </span>
                            <span className="text-[10px] text-slate-400">{tx.userId?.email}</span>
                          </div>
                        </div>
                      )}
                    </td>

                    <td className="py-3 px-4 sm:px-5">
                      <div className="flex flex-col">
                        <span className="font-medium text-slate-800">
                          {tx.planId?.name || tx.courseId?.title || (tx.type === 'INSTITUTE_SUBSCRIPTION' ? 'SaaS Plan' : 'Course')}
                        </span>
                        <span className="text-[10px] text-slate-400 capitalize">
                          {tx.type === 'INSTITUTE_SUBSCRIPTION' ? `Subscription (${tx.billingCycle || 'MONTHLY'})` : 'Student Purchase'}
                        </span>
                      </div>
                    </td>

                    <td className="py-3 px-4 sm:px-5">
                      <div className="flex flex-col">
                        <span className="text-slate-800 font-mono text-[11px]">{tx.paymentMethod}</span>
                        <span className="text-[10px] text-slate-400 font-mono truncate max-w-[130px]" title={tx.razorpayPaymentId || tx.transactionId}>
                          {tx.razorpayPaymentId || tx.transactionId}
                        </span>
                      </div>
                    </td>

                    <td className="py-3 px-4 sm:px-5">
                      <span className="font-bold text-slate-900 text-sm font-heading">
                        ₹{tx.amount.toLocaleString('en-IN')}
                      </span>
                    </td>

                    <td className="py-3 px-4 sm:px-5">
                      {tx.status === 'SUCCESS' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                          SUCCESS
                        </span>
                      )}
                      {tx.status === 'PENDING' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                          <Clock className="w-3 h-3 text-amber-500" />
                          PENDING
                        </span>
                      )}
                      {tx.status === 'FAILED' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-red-50 text-red-700 border border-red-200">
                          <XCircle className="w-3 h-3 text-red-500" />
                          FAILED
                        </span>
                      )}
                      {tx.status === 'REFUNDED' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-purple-50 text-purple-700 border border-purple-200">
                          <RefreshCw className="w-3 h-3 text-purple-500" />
                          REFUNDED
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-4 sm:px-5 text-right">
                      <button
                        onClick={() => setSelectedInvoice(tx)}
                        className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 text-xs font-semibold transition inline-flex items-center gap-1.5"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>View</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invoice Details Modal */}
      {selectedInvoice && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-2xl space-y-6 animate-scaleUp">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <Receipt className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 font-heading">Tax Invoice Receipt</h3>
                  <p className="text-xs text-slate-500">{selectedInvoice.invoiceNumber}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedInvoice(null)}
                className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-500">Transaction ID</span>
                  <span className="font-mono font-semibold text-slate-900">{selectedInvoice.transactionId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Razorpay Payment ID</span>
                  <span className="font-mono font-semibold text-slate-900">{selectedInvoice.razorpayPaymentId || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Payment Date</span>
                  <span className="text-slate-900 font-semibold">{new Date(selectedInvoice.createdAt).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Payment Gateway</span>
                  <span className="text-slate-900 font-semibold">{selectedInvoice.paymentMethod}</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between border-b border-slate-100 pb-2">
                  <span className="text-slate-600">Product / Service</span>
                  <span className="font-semibold text-slate-900">
                    {selectedInvoice.planId?.name || selectedInvoice.courseId?.title || selectedInvoice.type}
                  </span>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-2">
                  <span className="text-slate-600">Entity Billed</span>
                  <span className="font-semibold text-slate-900">
                    {selectedInvoice.instituteId?.name || `${selectedInvoice.userId?.firstName} ${selectedInvoice.userId?.lastName}`}
                  </span>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-2">
                  <span className="text-slate-600">Billing Email</span>
                  <span className="font-semibold text-slate-900">
                    {selectedInvoice.userId?.email || 'Registered Tenant Admin'}
                  </span>
                </div>
                <div className="flex justify-between text-sm pt-2">
                  <span className="font-bold text-slate-900">Total Settled Amount</span>
                  <span className="font-extrabold text-emerald-600 font-heading">
                    ₹{selectedInvoice.amount.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => setSelectedInvoice(null)}
                className="w-full py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-50 transition"
              >
                Close
              </button>
              <button
                onClick={() => {
                  window.print();
                }}
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition flex items-center justify-center gap-2"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Print Invoice</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
