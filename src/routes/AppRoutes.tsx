import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { LoginPage } from '../pages/auth/LoginPage.js';
import { ProtectedRoute } from './ProtectedRoute.js';

// Layouts
import { InstituteLayout } from '../layouts/InstituteLayout.js';
import { TeacherLayout } from '../layouts/TeacherLayout.js';
import { StudentLayout } from '../layouts/StudentLayout.js';
import { SuperAdminLayout } from '../layouts/SuperAdminLayout.js';

// Institute Pages
import { InstituteDashboardPage } from '../pages/institute/InstituteDashboardPage.js';
import { ProfileBrandingPage } from '../pages/institute/ProfileBrandingPage.js';
import { ReportsPage } from '../pages/institute/ReportsPage.js';
import { RolesPage } from '../pages/institute/RolesPage.js';
import { StudentsPage } from '../pages/student/StudentsPage.js';
import { StudentDetailPage } from '../pages/student/StudentDetailPage.js';
import { TeachersPage } from '../pages/teacher/TeachersPage.js';
import { CoursesPage } from '../pages/course/CoursesPage.js';
import { BatchesPage } from '../pages/batch/BatchesPage.js';
import { SubjectsPage } from '../pages/subject/SubjectsPage.js';
import { AttendancePage } from '../pages/attendance/AttendancePage.js';
import { ExamsPage } from '../pages/exam/ExamsPage.js';
import { AssignmentsPage } from '../pages/assignment/AssignmentsPage.js';
import { FeesPage } from '../pages/fee/FeesPage.js';

// Super Admin Pages
import { SuperAdminDashboardPage } from '../pages/superAdmin/SuperAdminDashboardPage.js';
import { SuperAdminInstitutesPage } from '../pages/superAdmin/SuperAdminInstitutesPage.js';
import { SuperAdminPlansPage } from '../pages/superAdmin/SuperAdminPlansPage.js';
import { SuperAdminCouponsPage } from '../pages/superAdmin/SuperAdminCouponsPage.js';
import { SuperAdminRevenuePage } from '../pages/superAdmin/SuperAdminRevenuePage.js';
import { SuperAdminUsersPage } from '../pages/superAdmin/SuperAdminUsersPage.js';
import { SuperAdminAuditPage } from '../pages/superAdmin/SuperAdminAuditPage.js';
import { SuperAdminTicketsPage } from '../pages/superAdmin/SuperAdminTicketsPage.js';
import { SuperAdminSettingsPage } from '../pages/superAdmin/SuperAdminSettingsPage.js';

// Teacher Pages
import { TeacherDashboardPage } from '../pages/teacher/TeacherDashboardPage.js';
import { TeacherCoursesPage } from '../pages/teacher/TeacherCoursesPage.js';
import { TeacherBatchesPage } from '../pages/teacher/TeacherBatchesPage.js';
import { TeacherLiveClassesPage } from '../pages/teacher/TeacherLiveClassesPage.js';
import { TeacherAttendancePage } from '../pages/teacher/TeacherAttendancePage.js';
import { TeacherAssignmentsPage } from '../pages/teacher/TeacherAssignmentsPage.js';
import { TeacherQuestionsPage } from '../pages/teacher/TeacherQuestionsPage.js';
import { TeacherDoubtsPage } from '../pages/teacher/TeacherDoubtsPage.js';
import { TeacherReportsPage } from '../pages/teacher/TeacherReportsPage.js';

// Student Pages
import { StudentDashboardPage } from '../pages/student/StudentDashboardPage.js';
import { StudentCoursesPage } from '../pages/student/StudentCoursesPage.js';
import { CoursePlayerPage } from '../pages/student/CoursePlayerPage.js';
import { StudentLiveClassesPage } from '../pages/student/StudentLiveClassesPage.js';
import { StudentAssignmentsPage } from '../pages/student/StudentAssignmentsPage.js';
import { StudentExamsPage } from '../pages/student/StudentExamsPage.js';
import { StudentAttendancePage } from '../pages/student/StudentAttendancePage.js';
import { StudentCertificatesPage } from '../pages/student/StudentCertificatesPage.js';
import { StudentDoubtsPage } from '../pages/student/StudentDoubtsPage.js';
import { StudentProfilePage } from '../pages/student/StudentProfilePage.js';

// Communication Module
import { CourseCommunityPage } from '../pages/communication/CourseCommunityPage.js';


import { useAppSelector } from '../store/index.js';

const getDashboardPath = (role?: string) => {
  switch (role) {
    case 'SUPER_ADMIN':
      return '/super-admin/dashboard';
    case 'INSTITUTE_ADMIN':
    case 'STAFF':
      return '/institute/dashboard';
    case 'TEACHER':
      return '/teacher/dashboard';
    case 'STUDENT':
      return '/student/dashboard';
    default:
      return '/login';
  }
};

export const AppRoutes: React.FC = () => {
  const { isAuthenticated, user } = useAppSelector((state) => state.auth);

  return (
    <Routes>
      {/* Public Route */}
      <Route
        path="/login"
        element={
          isAuthenticated ? (
            <Navigate to={getDashboardPath(user?.role)} replace />
          ) : (
            <LoginPage />
          )
        }
      />

      {/* Institute Admin & Staff Panel Routes */}
      <Route element={<ProtectedRoute allowedRoles={['INSTITUTE_ADMIN', 'SUPER_ADMIN', 'STAFF', 'TEACHER', 'STUDENT']} />}>
        <Route path="/institute" element={<InstituteLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<InstituteDashboardPage />} />
          <Route path="profile" element={<ProfileBrandingPage />} />
          <Route path="roles" element={<RolesPage />} />
          <Route path="students" element={<StudentsPage />} />
          <Route path="students/:id" element={<StudentDetailPage />} />
          <Route path="teachers" element={<TeachersPage />} />
          <Route path="parents" element={<Navigate to="/institute/students" replace />} />
          <Route path="courses" element={<CoursesPage />} />
          <Route path="batches" element={<BatchesPage />} />
          <Route path="subjects" element={<SubjectsPage />} />
          <Route path="enrollments" element={<Navigate to="/institute/students" replace />} />
          <Route path="attendance" element={<AttendancePage />} />
          <Route path="exams" element={<ExamsPage />} />
          <Route path="assignments" element={<AssignmentsPage />} />
          <Route path="certificates" element={<CoursesPage />} />
          <Route path="fees" element={<FeesPage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="notifications" element={<InstituteDashboardPage />} />
          <Route path="settings" element={<ProfileBrandingPage />} />
        </Route>
      </Route>

      {/* Teacher Panel Routes */}
      <Route element={<ProtectedRoute allowedRoles={['TEACHER', 'INSTITUTE_ADMIN', 'SUPER_ADMIN']} />}>
        <Route path="/teacher" element={<TeacherLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<TeacherDashboardPage />} />
          <Route path="courses" element={<TeacherCoursesPage />} />
          <Route path="batches" element={<TeacherBatchesPage />} />
          <Route path="live-classes" element={<TeacherLiveClassesPage />} />
          <Route path="attendance" element={<TeacherAttendancePage />} />
          <Route path="assignments" element={<TeacherAssignmentsPage />} />
          <Route path="questions" element={<TeacherQuestionsPage />} />
          <Route path="doubts" element={<TeacherDoubtsPage />} />
          <Route path="community" element={<CourseCommunityPage />} />
          <Route path="reports" element={<TeacherReportsPage />} />
        </Route>
      </Route>

      {/* Student Panel Routes */}
      <Route element={<ProtectedRoute allowedRoles={['STUDENT', 'INSTITUTE_ADMIN', 'SUPER_ADMIN']} />}>
        <Route path="/student" element={<StudentLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<StudentDashboardPage />} />
          <Route path="courses" element={<StudentCoursesPage />} />
          <Route path="live-classes" element={<StudentLiveClassesPage />} />
          <Route path="assignments" element={<StudentAssignmentsPage />} />
          <Route path="exams" element={<StudentExamsPage />} />
          <Route path="attendance" element={<StudentAttendancePage />} />
          <Route path="certificates" element={<StudentCertificatesPage />} />
          <Route path="doubts" element={<StudentDoubtsPage />} />
          <Route path="community" element={<CourseCommunityPage />} />
          <Route path="profile" element={<StudentProfilePage />} />
        </Route>
        {/* Fullscreen Classroom Course Player */}
        <Route path="/student/courses/:courseId/learn" element={<CoursePlayerPage />} />
      </Route>

      {/* Super Admin Panel Routes */}
      <Route element={<ProtectedRoute allowedRoles={['SUPER_ADMIN']} />}>
        <Route path="/super-admin" element={<SuperAdminLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<SuperAdminDashboardPage />} />
          <Route path="institutes" element={<SuperAdminInstitutesPage />} />
          <Route path="plans" element={<SuperAdminPlansPage />} />
          <Route path="users" element={<Navigate to="/super-admin/institutes" replace />} />
          <Route path="revenue" element={<SuperAdminRevenuePage />} />
          <Route path="coupons" element={<SuperAdminCouponsPage />} />
          <Route path="audit-logs" element={<SuperAdminAuditPage />} />
          <Route path="tickets" element={<SuperAdminTicketsPage />} />
          <Route path="settings" element={<SuperAdminSettingsPage />} />
        </Route>
      </Route>

      {/* Catch-all root redirect */}
      <Route
        path="*"
        element={
          isAuthenticated ? (
            <Navigate to={getDashboardPath(user?.role)} replace />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />
    </Routes>
  );
};

