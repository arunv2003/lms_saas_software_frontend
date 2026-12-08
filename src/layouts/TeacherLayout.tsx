import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../store/index.js';
import { logout } from '../store/authSlice.js';
import {
  LayoutDashboard,
  BookOpen,
  Users,
  Video,
  FileText,
  HelpCircle,
  BarChart3,
  LogOut,
  Menu,
  X,
  CalendarCheck,
  GraduationCap,
  Sparkles,
} from 'lucide-react';
import { NotificationBell } from '../components/NotificationBell.js';

interface NavItem {
  name: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
}

const navItems: NavItem[] = [
  { name: 'Dashboard', path: '/teacher/dashboard', icon: LayoutDashboard },
  { name: 'My Courses', path: '/teacher/courses', icon: BookOpen },
  { name: 'Batches', path: '/teacher/batches', icon: Users },
  { name: 'Live Classes', path: '/teacher/live-classes', icon: Video },
  { name: 'Attendance', path: '/teacher/attendance', icon: CalendarCheck },
  { name: 'Assignments & Grading', path: '/teacher/assignments', icon: FileText },
  { name: 'Question Bank', path: '/teacher/questions', icon: GraduationCap },
  { name: 'Student Doubts', path: '/teacher/doubts', icon: HelpCircle },
  { name: 'Performance Reports', path: '/teacher/reports', icon: BarChart3 },
];

export const TeacherLayout: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAppSelector((state) => state.auth);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const getPageTitle = () => {
    const current = navItems.find((item) => location.pathname.startsWith(item.path));
    return current ? current.name : 'Teacher Portal';
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row text-slate-800">
      {/* Mobile Top Bar */}
      <div className="lg:hidden flex items-center justify-between px-4 py-3 bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
          <span className="font-bold text-lg text-emerald-600">Faculty Studio</span>
        </div>
        <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 font-bold flex items-center justify-center text-sm">
          {user?.firstName?.[0] || 'T'}
        </div>
      </div>

      {/* Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden backdrop-blur-xs"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 h-screen w-64 bg-slate-900 text-white z-50 flex flex-col transition-transform duration-300 ease-in-out ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-white p-1 flex items-center justify-center shadow-md overflow-hidden">
              <img src="/logo.png" alt="AS IT SOLUTIONS" className="w-full h-full object-contain" />
            </div>
            <div>
              <h1 className="font-bold text-white text-base">AS IT SOLUTIONS</h1>
              <p className="text-xs text-emerald-300 font-medium">Teacher Studio</p>
            </div>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-slate-400 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          <div className="text-xs font-semibold uppercase text-slate-400 px-3 pb-2 tracking-wider">
            Instruction
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname.startsWith(item.path);
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center space-x-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-all ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/30'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </div>

        <div className="p-4 border-t border-slate-800 bg-slate-950/40">
          <div className="flex items-center justify-between">
            <div className="truncate pr-2">
              <p className="text-sm font-semibold text-white truncate">
                {user?.firstName} {user?.lastName}
              </p>
              <p className="text-xs text-slate-400 truncate">{user?.email}</p>
            </div>
            <button
              onClick={handleLogout}
              title="Logout"
              className="p-2 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded-lg transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="hidden lg:flex items-center justify-between px-8 py-4 bg-white border-b border-slate-200/80 sticky top-0 z-30 shadow-xs">
          <div>
            <h2 className="text-xl font-bold text-slate-900">{getPageTitle()}</h2>
            <p className="text-xs text-slate-500">Manage curriculum, conduct live classes, and evaluate students</p>
          </div>

          <div className="flex items-center space-x-4">
            <NotificationBell />
            <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-700 font-bold flex items-center justify-center text-sm ring-2 ring-emerald-500/20">
              {user?.firstName?.[0] || 'T'}
            </div>
            <div className="text-left">
              <div className="text-xs font-bold text-slate-800">
                {user?.firstName} {user?.lastName}
              </div>
              <div className="text-[10px] text-slate-500 font-medium">Instructor</div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default TeacherLayout;
