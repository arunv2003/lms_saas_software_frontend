import { api } from './api.js';

export const superAdminService = {
  getDashboard: async () => {
    const res = await api.get('/super-admin/dashboard');
    return res.data;
  },
  getInstitutes: async (params?: Record<string, any>) => {
    const res = await api.get('/super-admin/institutes', { params });
    return res.data;
  },
  getPlans: async () => {
    const res = await api.get('/super-admin/plans');
    return res.data;
  },
  getRevenue: async (params?: Record<string, any>) => {
    const res = await api.get('/super-admin/revenue', { params });
    return res.data;
  },
  getUsers: async (params?: Record<string, any>) => {
    const res = await api.get('/super-admin/users', { params });
    return res.data;
  },
  getAuditLogs: async (params?: Record<string, any>) => {
    const res = await api.get('/super-admin/audit-logs', { params });
    return res.data;
  },
  getTickets: async (params?: Record<string, any>) => {
    const res = await api.get('/super-admin/tickets', { params });
    return res.data;
  },
  getSettings: async () => {
    const res = await api.get('/super-admin/settings');
    return res.data;
  },
};

export default superAdminService;
