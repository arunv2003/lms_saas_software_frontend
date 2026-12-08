import { api } from './api.js';

export const studentService = {
  getDashboard: async () => {
    const res = await api.get('/student/dashboard');
    return res.data;
  },
  getCourses: async () => {
    const res = await api.get('/student/courses');
    return res.data;
  },
  getCourseContent: async (courseId: string) => {
    const res = await api.get(`/student/courses/${courseId}`);
    return res.data;
  },
  getAssignments: async () => {
    const res = await api.get('/student/assignments');
    return res.data;
  },
  getExams: async () => {
    const res = await api.get('/student/exams');
    return res.data;
  },
  getLiveClasses: async () => {
    const res = await api.get('/student/live-classes');
    return res.data;
  },
  getAttendance: async () => {
    const res = await api.get('/student/attendance');
    return res.data;
  },
  markAttendance: async (remarks?: string) => {
    const res = await api.post('/student/attendance/mark', { remarks });
    return res.data;
  },
  getCertificates: async () => {
    const res = await api.get('/student/certificates');
    return res.data;
  },
  getDoubts: async () => {
    const res = await api.get('/student/doubts');
    return res.data;
  },
};

export default studentService;
