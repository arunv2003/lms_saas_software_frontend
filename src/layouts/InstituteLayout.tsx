import React, { useState, useMemo } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  GraduationCap,
  Users,
  BookOpen,
  CalendarDays,
  Layers,
  ClipboardCheck,
  FileCheck2,
  FileText,
  Award,
  CreditCard,
  BarChart3,
  Bell,
  HelpCircle,
  LogOut,
  Menu,
  X,
  Search,
  ChevronRight,
  AlertTriangle,
  ShieldCheck,
  TrendingUp,
  Tag,
  LifeBuoy,
  Settings,
  Video,
  CalendarCheck,
  UserCheck,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../store/index.js';
import { logout } from '../store/authSlice.js';
import { api } from '../services/api.js';
import { NotificationBell } from '../components/NotificationBell.js';
import { usePermission } from '../hooks/usePermission.js';

import { updateTenantBranding } from '../store/authSlice.js';

interface NavItem {
  title: string;
  path: string;
  icon: React.ElementType;
  module?: string;
  badge?: string;
}

// 1. Super Admin SaaS Platform Modules
const superAdminNavItems: NavItem[] = [
  { title: 'Overview & KPIs', path: '/super-admin/dashboard', icon: LayoutDashboard },
  { title: 'Tenants & Institutes', path: '/super-admin/institutes', icon: Building2 },
  { title: 'Plans & Pricing', path: '/super-admin/plans', icon: CreditCard },
  { title: 'Revenue & Invoices', path: '/super-admin/revenue', icon: TrendingUp },
  { title: 'Promotions & Coupons', path: '/super-admin/coupons', icon: Tag },
  { title: 'Audit Trail & Logs', path: '/super-admin/audit-logs', icon: ShieldCheck },
  { title: 'Support & Tickets', path: '/super-admin/tickets', icon: LifeBuoy },
  { title: 'Global Settings', path: '/super-admin/settings', icon: Settings },
];

// 2A. School (K-12 / LKG to 12th) Admin Modules - Concise & Clean
const schoolAdminNavItems: NavItem[] = [
  { title: 'Dashboard', path: '/institute/dashboard', icon: LayoutDashboard, module: 'dashboard' },
  { title: 'Classes', path: '/institute/batches', icon: CalendarDays, module: 'batches' },
  { title: 'Students', path: '/institute/students', icon: Users, module: 'students' },
  { title: 'Teachers', path: '/institute/teachers', icon: GraduationCap, module: 'teachers' },
  { title: 'Subjects', path: '/institute/subjects', icon: Layers, module: 'subjects' },
  { title: 'Attendance', path: '/institute/attendance', icon: ClipboardCheck, module: 'attendance' },
  { title: 'Homework', path: '/institute/assignments', icon: FileText, module: 'assignments' },
  { title: 'Exams', path: '/institute/exams', icon: FileCheck2, module: 'exams' },
  { title: 'Fees', path: '/institute/fees', icon: CreditCard, module: 'fees' },
  { title: 'Certificates (TC)', path: '/institute/certificates', icon: Award, module: 'certificates' },
  { title: 'Courses', path: '/institute/courses', icon: BookOpen, module: 'courses' },
  { title: 'Notices', path: '/institute/notifications', icon: Bell, module: 'communication' },
  { title: 'Reports', path: '/institute/reports', icon: BarChart3, module: 'reports' },
  { title: 'Roles', path: '/institute/roles', icon: ShieldCheck, module: 'roles' },
  { title: 'Settings', path: '/institute/profile', icon: Building2, module: 'settings' },
];

// 2B. College / Degree / University Admin Modules - Concise & Clean
const collegeAdminNavItems: NavItem[] = [
  { title: 'Dashboard', path: '/institute/dashboard', icon: LayoutDashboard, module: 'dashboard' },
  { title: 'Degrees & Courses', path: '/institute/courses', icon: BookOpen, module: 'courses' },
  { title: 'Master Subjects', path: '/institute/subjects', icon: Layers, module: 'subjects' },
  { title: 'Faculty & Depts', path: '/institute/teachers', icon: GraduationCap, module: 'teachers' },
  { title: 'Students', path: '/institute/students', icon: Users, module: 'students' },
  { title: 'Attendance', path: '/institute/attendance', icon: ClipboardCheck, module: 'attendance' },
  { title: 'Exams & CGPA', path: '/institute/exams', icon: FileCheck2, module: 'exams' },
  { title: 'Assignments', path: '/institute/assignments', icon: FileText, module: 'assignments' },
  { title: 'Degrees & TC', path: '/institute/certificates', icon: Award, module: 'certificates' },
  { title: 'Fees', path: '/institute/fees', icon: CreditCard, module: 'fees' },
  { title: 'Reports', path: '/institute/reports', icon: BarChart3, module: 'reports' },
  { title: 'Circulars', path: '/institute/notifications', icon: Bell, module: 'communication' },
  { title: 'Roles', path: '/institute/roles', icon: ShieldCheck, module: 'roles' },
  { title: 'Settings', path: '/institute/profile', icon: Building2, module: 'settings' },
];

// 3A. School Teacher Modules
const schoolTeacherNavItems: NavItem[] = [
  { title: 'Dashboard', path: '/teacher/dashboard', icon: LayoutDashboard, module: 'dashboard' },
  { title: 'Classes', path: '/teacher/batches', icon: CalendarDays, module: 'batches' },
  { title: 'Attendance', path: '/teacher/attendance', icon: ClipboardCheck, module: 'attendance' },
  { title: 'Homework', path: '/teacher/assignments', icon: FileText, module: 'assignments' },
  { title: 'Exams', path: '/teacher/questions', icon: GraduationCap, module: 'exams' },
  { title: 'Subjects', path: '/teacher/courses', icon: BookOpen, module: 'courses' },
  { title: 'Live Class', path: '/teacher/live-classes', icon: Video, module: 'live_classes' },
  { title: 'Doubts', path: '/teacher/doubts', icon: HelpCircle, module: 'doubts' },
  { title: 'Notices', path: '/teacher/community', icon: Bell, module: 'communication' },
  { title: 'Reports', path: '/teacher/reports', icon: BarChart3, module: 'reports' },
];

// 3B. College Faculty Modules
const collegeFacultyNavItems: NavItem[] = [
  { title: 'Dashboard', path: '/teacher/dashboard', icon: LayoutDashboard, module: 'dashboard' },
  { title: 'Courses', path: '/teacher/courses', icon: BookOpen, module: 'courses' },
  { title: 'Batches & Labs', path: '/teacher/batches', icon: CalendarDays, module: 'batches' },
  { title: 'Attendance', path: '/teacher/attendance', icon: ClipboardCheck, module: 'attendance' },
  { title: 'Assignments', path: '/teacher/assignments', icon: FileText, module: 'assignments' },
  { title: 'Exams', path: '/teacher/questions', icon: GraduationCap, module: 'exams' },
  { title: 'Live Lecture', path: '/teacher/live-classes', icon: Video, module: 'live_classes' },
  { title: 'Doubts', path: '/teacher/doubts', icon: HelpCircle, module: 'doubts' },
  { title: 'Community', path: '/teacher/community', icon: Bell, module: 'communication' },
  { title: 'Reports', path: '/teacher/reports', icon: BarChart3, module: 'reports' },
];

// 4A. School Student Modules
const schoolStudentNavItems: NavItem[] = [
  { title: 'Dashboard', path: '/student/dashboard', icon: LayoutDashboard, module: 'dashboard' },
  { title: 'Homework', path: '/student/assignments', icon: FileText, module: 'assignments' },
  { title: 'Courses', path: '/student/courses', icon: BookOpen, module: 'courses' },
  { title: 'Exams', path: '/student/exams', icon: GraduationCap, module: 'exams' },
  { title: 'Attendance', path: '/student/attendance', icon: CalendarCheck, module: 'attendance' },
  { title: 'Report Cards', path: '/student/certificates', icon: Award, module: 'certificates' },
  { title: 'Live Class', path: '/student/live-classes', icon: Video, module: 'live_classes' },
  { title: 'Doubts', path: '/student/doubts', icon: HelpCircle, module: 'doubts' },
  { title: 'Profile', path: '/student/profile', icon: UserCheck, module: 'settings' },
];

// 4B. College Student Modules
const collegeStudentNavItems: NavItem[] = [
  { title: 'Dashboard', path: '/student/dashboard', icon: LayoutDashboard, module: 'dashboard' },
  { title: 'Courses', path: '/student/courses', icon: BookOpen, module: 'courses' },
  { title: 'Assignments', path: '/student/assignments', icon: FileText, module: 'assignments' },
  { title: 'Exams & CGPA', path: '/student/exams', icon: GraduationCap, module: 'exams' },
  { title: 'Attendance', path: '/student/attendance', icon: CalendarCheck, module: 'attendance' },
  { title: 'Degrees & TC', path: '/student/certificates', icon: Award, module: 'certificates' },
  { title: 'Live Lecture', path: '/student/live-classes', icon: Video, module: 'live_classes' },
  { title: 'Doubts', path: '/student/doubts', icon: HelpCircle, module: 'doubts' },
  { title: 'Profile', path: '/student/profile', icon: UserCheck, module: 'settings' },
];

export const InstituteLayout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const user = useAppSelector((state) => state.auth.user);
  const tenant = useAppSelector((state) => state.auth.tenant);
  const { can, permissions } = usePermission();

  // Determine whether this tenant is College / Degree or K-12 School (LKG-12)
  const isCollege =
    tenant?.academicClassification === 'COLLEGE' ||
    tenant?.instituteType === 'COLLEGE' ||
    tenant?.instituteType === 'UNIVERSITY';

  // Synchronize latest tenant classification from backend profile if authenticated
  React.useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (user && user.role !== 'SUPER_ADMIN' && token) {
      api
        .get('/institute/profile')
        .then((res) => {
          if (res.data?.data) {
            dispatch(updateTenantBranding(res.data.data));
          }
        })
        .catch(() => {});
    }
  }, [user, dispatch]);

  // Dynamic Navigation Items based on active logged in Role & Academy Classification
  const visibleItems = useMemo(() => {
    if (!user) return [];

    // 1. Super Admin: Full SaaS platform modules
    if (user.role === 'SUPER_ADMIN') {
      return superAdminNavItems;
    }

    // 2. Institute Admin: Specialized College vs School Modules
    if (user.role === 'INSTITUTE_ADMIN') {
      return isCollege ? collegeAdminNavItems : schoolAdminNavItems;
    }

    // 3. Teacher: Specialized College vs School Faculty Modules
    if (user.role === 'TEACHER') {
      const teacherItems = isCollege ? collegeFacultyNavItems : schoolTeacherNavItems;
      if (permissions && permissions.length > 0 && !permissions.some((p) => p.module === '*')) {
        return teacherItems.filter((item) => !item.module || can(item.module, 'read'));
      }
      return teacherItems;
    }

    // 4. Student: Specialized College vs School Student Modules
    if (user.role === 'STUDENT') {
      return isCollege ? collegeStudentNavItems : schoolStudentNavItems;
    }

    // 5. Staff / Custom Role: Specialized College vs School Modules filtered by permissions
    const staffItems = isCollege ? collegeAdminNavItems : schoolAdminNavItems;
    return staffItems.filter((item) => !item.module || can(item.module, 'read'));
  }, [user, permissions, can, isCollege]);

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Ignore network errors on logout
    }
    dispatch(logout());
    navigate('/login');
  };

  const getPageTitle = () => {
    const allItems = [
      ...superAdminNavItems,
      ...collegeAdminNavItems,
      ...schoolAdminNavItems,
      ...collegeFacultyNavItems,
      ...schoolTeacherNavItems,
      ...collegeStudentNavItems,
      ...schoolStudentNavItems,
    ];
    const match = allItems.find(
      (i) => i.path === location.pathname || (i.path.length > 10 && location.pathname.startsWith(i.path))
    );
    if (match) return match.title;
    if (user?.role === 'SUPER_ADMIN') return 'Super Admin Platform';
    if (user?.role === 'TEACHER') return isCollege ? 'Faculty Studio' : 'Teacher Studio';
    if (user?.role === 'STUDENT') return isCollege ? 'University Portal' : 'Student Portal';
    return isCollege ? 'College Administration' : 'School Administration';
  };

  const portalTitle = useMemo(() => {
    if (user?.role === 'SUPER_ADMIN') return 'Platform SaaS Admin';
    return tenant?.name || (isCollege ? 'College Portal' : 'School Portal');
  }, [user, tenant, isCollege]);

  const portalSubtitle = useMemo(() => {
    if (user?.role === 'SUPER_ADMIN') return 'SaaS Super Admin';
    if (user?.role === 'TEACHER') return isCollege ? 'Faculty Portal' : 'Teacher Studio';
    if (user?.role === 'STUDENT') return isCollege ? 'Degree Portal' : 'Student Portal';
    return tenant?.subdomain ? `${tenant.subdomain}.lms` : (isCollege ? 'College Admin' : 'School Admin');
  }, [user, tenant, isCollege]);

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 h-screen z-50 flex flex-col bg-slate-900 text-slate-300 transition-all duration-300 ease-in-out border-r border-slate-800 ${sidebarOpen ? 'w-64' : 'w-20'
          } ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Brand Header */}
        {sidebarOpen ? (
          <div className="h-16 flex items-center justify-between px-4 border-b border-slate-800/80">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="w-10 h-10 rounded-xl bg-white p-1 flex items-center justify-center shadow-md shrink-0 overflow-hidden">
                <img
                  src={user?.role === 'SUPER_ADMIN' ? '/logo.png' : tenant?.logoUrl || '/logo.png'}
                  alt="Logo"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="flex flex-col truncate">
                <span className="font-semibold text-white text-sm truncate font-heading">
                  {portalTitle}
                </span>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="text-[10px] text-indigo-400 font-mono truncate">
                    {portalSubtitle}
                  </span>
                  {user?.role !== 'SUPER_ADMIN' && (
                    <span
                      className={`text-[9px] px-1.5 py-0.2 rounded font-semibold uppercase tracking-wider shrink-0 ${
                        isCollege ? 'bg-amber-500/20 text-amber-300' : 'bg-emerald-500/20 text-emerald-300'
                      }`}
                    >
                      {isCollege ? 'Degree' : 'LKG-12'}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="hidden lg:flex p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
              title="Collapse Sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        ) : (
          <div className="h-16 flex items-center justify-center border-b border-slate-800/80 px-2">
            <button
              onClick={() => setSidebarOpen(true)}
              className="relative w-10 h-10 rounded-xl bg-white p-1 flex items-center justify-center shadow-md overflow-hidden group cursor-pointer hover:ring-2 hover:ring-indigo-500 transition-all"
              title="Click to expand sidebar"
            >
              <img
                src={user?.role === 'SUPER_ADMIN' ? '/logo.png' : tenant?.logoUrl || '/logo.png'}
                alt="Logo"
                className="w-full h-full object-contain group-hover:opacity-10 transition-opacity"
              />
              <Menu className="w-5 h-5 text-indigo-600 absolute opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
          </div>
        )}

        {/* Navigation List - Clean & without section labels */}
        <div className={`flex-1 overflow-y-auto ${sidebarOpen ? 'px-3 py-4 space-y-1' : 'px-2 py-4 space-y-1'}`}>
          {visibleItems.map((item) => {
            const Icon = item.icon;
            const isExact = location.pathname === item.path;
            const isChild =
              item.path !== '/institute/dashboard' &&
              item.path !== '/teacher/dashboard' &&
              item.path !== '/student/dashboard' &&
              item.path !== '/super-admin/dashboard' &&
              location.pathname.startsWith(item.path);
            const active = isExact || isChild;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setMobileMenuOpen(false)}
                className={
                  `flex items-center ${sidebarOpen ? 'gap-3 px-3 py-2.5' : 'justify-center p-2.5'
                  } rounded-xl text-sm font-medium transition-all group ${active
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`
                }
                title={!sidebarOpen ? item.title : undefined}
              >
                <Icon className="w-5 h-5 shrink-0 transition-transform group-hover:scale-110" />
                {sidebarOpen && <span className="truncate">{item.title}</span>}
              </NavLink>
            );
          })}
        </div>

        {/* User Footer Profile */}
        <div className={`${sidebarOpen ? 'p-3' : 'p-2'} border-t border-slate-800/80 bg-slate-900/60`}>
          <div
            className={`flex items-center ${sidebarOpen ? 'justify-between p-2' : 'justify-center p-1'
              } gap-3 rounded-xl hover:bg-slate-800/50 transition`}
          >
            <div className={`flex items-center ${sidebarOpen ? 'gap-3' : 'justify-center'} overflow-hidden`}>
              <div
                className="w-9 h-9 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 flex items-center justify-center font-semibold text-sm shrink-0 cursor-pointer"
                title={!sidebarOpen ? `${user?.firstName} ${user?.lastName} (${user?.role})` : undefined}
              >
                {user?.firstName?.charAt(0) || 'U'}
              </div>
              {sidebarOpen && (
                <div className="flex flex-col truncate">
                  <span className="text-sm font-medium text-white truncate">
                    {user?.firstName} {user?.lastName}
                  </span>
                  <span className="text-xs text-slate-400 truncate">{user?.role}</span>
                </div>
              )}
            </div>
            {sidebarOpen && (
              <button
                onClick={handleLogout}
                className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition cursor-pointer"
                title="Sign out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Main Layout Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-slate-200 sticky top-0 z-30 flex items-center justify-between px-4 sm:px-6 shadow-xs">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition cursor-pointer"
              title="Open Menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold text-slate-900 font-heading">{getPageTitle()}</h1>
                
              </div>
              <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500">
                <span>{portalTitle}</span>
                <ChevronRight className="w-3 h-3 text-slate-400" />
                <span className="text-indigo-600 font-medium">{getPageTitle()}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3" />
              <input
                type="text"
                placeholder="Search..."
                className="pl-9 pr-4 py-1.5 bg-slate-100 hover:bg-slate-200/70 focus:bg-white text-xs rounded-full border border-transparent focus:border-indigo-500 focus:outline-hidden transition w-48 lg:w-64"
              />
            </div>

            <NotificationBell />

            <button
              onClick={handleLogout}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </header>

        {/* Page Content Viewport */}
        <main className="flex-1 px-4 sm:px-6 py-4 sm:py-5 w-full">
          {(() => {
            if (user?.role === 'SUPER_ADMIN') return null;

            const isSubscriptionExpired =
              tenant?.subscription?.status === 'EXPIRED' ||
              Boolean(
                tenant?.subscription?.currentPeriodEnd &&
                new Date(tenant.subscription.currentPeriodEnd) < new Date()
              );

            if (!isSubscriptionExpired) return null;

            return (
              <div className="mb-4 p-3.5 sm:p-4 rounded-xl bg-gradient-to-r from-red-500/10 via-amber-500/10 to-red-500/10 border-2 border-red-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs animate-fadeIn">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                    <AlertTriangle className="w-5 h-5 text-red-600" />
                  </div>
                  <div>
                    <span className="font-bold text-red-950 text-sm block">
                      Subscription License Expired ({tenant?.subscription?.plan || 'Standard License'})
                    </span>
                    <span className="text-xs text-red-700">
                      Faculty and student logins are currently locked. Course and student provisioning are paused until package renewal.
                    </span>
                  </div>
                </div>
                <NavLink
                  to="/institute/fees"
                  className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-md transition shrink-0 text-center"
                >
                  Renew Subscription License
                </NavLink>
              </div>
            );
          })()}
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default InstituteLayout;
