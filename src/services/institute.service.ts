import { api } from './api.js';

export const instituteService = {
  getDashboard: async () => {
    const res = await api.get('/institute/dashboard');
    return res.data;
  },
  getStudents: async (params?: Record<string, any>) => {
    const res = await api.get('/institute/students', { params });
    return res.data;
  },
  getTeachers: async (params?: Record<string, any>) => {
    const res = await api.get('/institute/teachers', { params });
    return res.data;
  },
  getCourses: async (params?: Record<string, any>) => {
    const res = await api.get('/institute/courses', { params });
    return res.data;
  },
  getBatches: async (params?: Record<string, any>) => {
    const res = await api.get('/institute/batches', { params });
    return res.data;
  },
  getAttendance: async (params?: Record<string, any>) => {
    const res = await api.get('/institute/attendance', { params });
    return res.data;
  },
  getFees: async (params?: Record<string, any>) => {
    const res = await api.get('/institute/fees', { params });
    return res.data;
  },
  getExams: async (params?: Record<string, any>) => {
    const res = await api.get('/institute/exams', { params });
    return res.data;
  },
  getReports: async (params?: Record<string, any>) => {
    const res = await api.get('/reports/overview', { params });
    return res.data;
  },
};

export default instituteService;
