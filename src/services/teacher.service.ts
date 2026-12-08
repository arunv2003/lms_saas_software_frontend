import { api } from './api.js';

export const teacherService = {
  getDashboard: async () => {
    const res = await api.get('/teacher/dashboard');
    return res.data;
  },
  getCourses: async () => {
    const res = await api.get('/teacher/courses');
    return res.data;
  },
  getBatches: async () => {
    const res = await api.get('/teacher/batches');
    return res.data;
  },
  getLiveClasses: async () => {
    const res = await api.get('/teacher/live-classes');
    return res.data;
  },
  getAttendance: async (batchId?: string) => {
    const res = await api.get('/teacher/attendance', { params: { batchId } });
    return res.data;
  },
  getAssignments: async () => {
    const res = await api.get('/teacher/assignments');
    return res.data;
  },
  getQuestions: async () => {
    const res = await api.get('/teacher/questions');
    return res.data;
  },
  getDoubts: async () => {
    const res = await api.get('/teacher/doubts');
    return res.data;
  },
  getReports: async () => {
    const res = await api.get('/teacher/reports');
    return res.data;
  },
};

export default teacherService;
