import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  Building2,
  CreditCard,
  ShieldCheck,
  Tag,
  LifeBuoy,
  Settings,
  TrendingUp,
  LogOut,
  Menu,
  X,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../store/index.js';
import { logout } from '../store/authSlice.js';
import { api } from '../services/api.js';
import { NotificationBell } from '../components/NotificationBell.js';

interface NavItem {
  title: string;
  path: string;
  icon: React.ElementType;
  badge?: string;
}

const navItems: NavItem[] = [
  { title: 'Tenants & Institutes', path: '/super-admin/institutes', icon: Building2 },
  { title: 'Plans & Pricing', path: '/super-admin/plans', icon: CreditCard },
  { title: 'Revenue & Invoices', path: '/super-admin/revenue', icon: TrendingUp },
  { title: 'Promotions & Coupons', path: '/super-admin/coupons', icon: Tag },
  { title: 'Audit Trail & Logs', path: '/super-admin/audit-logs', icon: ShieldCheck },
  { title: 'Support & Tickets', path: '/super-admin/tickets', icon: LifeBuoy },
  { title: 'Global Settings', path: '/super-admin/settings', icon: Settings },
];

export const SuperAdminLayout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const user = useAppSelector((state) => state.auth.user);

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
    const match = navItems.find((i) => i.path === location.pathname);
    if (match) return match.title;
    return 'Super Admin Platform Overview';
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-800">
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
                <img src="/logo.png" alt="AS IT SOLUTIONS" className="w-full h-full object-contain" />
              </div>
              <div className="flex flex-col truncate">
                <span className="font-semibold text-white text-sm truncate font-heading tracking-tight">
                  AS IT SOLUTIONS
                </span>
              </div>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="hidden lg:flex p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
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
              <img src="/logo.png" alt="AS IT SOLUTIONS" className="w-full h-full object-contain group-hover:opacity-10 transition-opacity" />
              <Menu className="w-5 h-5 text-indigo-600 absolute opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
          </div>
        )}

        {/* Navigation Items */}
        <div className={`flex-1 overflow-y-auto ${sidebarOpen ? 'px-3 py-4 space-y-1' : 'px-2 py-4 space-y-1'}`}>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center ${sidebarOpen ? 'gap-3 px-3 py-2.5' : 'justify-center p-2.5'
                  } rounded-xl text-sm font-medium transition-all group ${isActive
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`
                }
                title={!sidebarOpen ? item.title : undefined}
              >
                <Icon className="w-5 h-5 shrink-0 transition-transform group-hover:scale-110" />
                {sidebarOpen && <span className="truncate">{item.title}</span>}
                {sidebarOpen && item.badge && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-semibold">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </div>

        {/* User Footer Profile */}
        <div className={`${sidebarOpen ? 'p-3' : 'p-2'} border-t border-slate-800/80 bg-slate-900/60`}>
          <div className={`flex items-center ${sidebarOpen ? 'justify-between p-2' : 'justify-center p-1'} gap-3 rounded-xl hover:bg-slate-800/50 transition`}>
            <div className={`flex items-center ${sidebarOpen ? 'gap-3' : 'justify-center'} overflow-hidden`}>
              <div
                className="w-9 h-9 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 flex items-center justify-center font-semibold text-sm shrink-0 cursor-pointer"
                title={!sidebarOpen ? `${user?.firstName || 'Super'} ${user?.lastName || 'Admin'}` : undefined}
              >
                {user?.firstName?.charAt(0) || 'S'}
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
              <h1 className="text-lg font-bold text-slate-900 font-heading">{getPageTitle()}</h1>
              <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500">
                <span>Platform Administration</span>
                <ChevronRight className="w-3 h-3 text-slate-400" />
                <span className="text-indigo-600 font-medium">{getPageTitle()}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <NotificationBell />
            <button
              onClick={() => navigate('/institute/dashboard')}
              title="Preview Institute Admin Portal"
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 border border-slate-200 rounded-lg transition cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5 text-indigo-500" />
              <span>Institute View</span>
            </button>

            <button
              onClick={handleLogout}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </header>

        {/* Page Content Viewport */}
        <main className="flex-1 px-4 sm:px-6 py-4 sm:py-5 w-full">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default SuperAdminLayout;
