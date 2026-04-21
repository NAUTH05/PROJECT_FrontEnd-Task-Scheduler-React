import {
    CheckSquare,
    FolderOpen,
    LayoutDashboard,
    LogOut,
    Menu,
    Settings,
    X
} from 'lucide-react';
import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Avatar } from '../ui/Common';
import PageTransition from '../ui/PageTransition';
import NotificationBell from './NotificationBell';
import SettingsPanel from './SettingsPanel';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/projects',  icon: FolderOpen,       label: 'Dự án' },
  { to: '/tasks',     icon: CheckSquare,       label: 'Công việc' },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  return (
    <div className="flex h-screen bg-dark-900 overflow-hidden">
      {/* ── Mobile overlay ───────────────────────────────────────────── */}
      {sidebarOpen && (
        <div
          className="backdrop-notion z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ── Sidebar ──────────────────────────────────────────────────── */}
      <aside
        className={`fixed top-0 left-0 h-full w-64 bg-dark-800 border-r border-dark-400 z-30 transform transition-transform duration-300 ease-notion-spring
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:relative lg:translate-x-0 flex flex-col`}
      >
        {/* Logo */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-dark-400">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-600 to-cyan-500 flex items-center justify-center shadow-glow transition-shadow duration-300 hover:shadow-glow-lg">
              <CheckSquare className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-bold text-gradient">TaskScheduler</span>
          </div>
          <button
            className="lg:hidden p-1 text-slate-400 hover:text-white transition-colors duration-150"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ease-notion group relative
                ${isActive
                  ? 'bg-gradient-to-r from-primary-700/60 to-cyan-700/40 text-primary-300 border border-primary-700/50 shadow-glow nav-active-indicator'
                  : 'text-slate-400 hover:text-white hover:bg-dark-500 hover:translate-x-[2px]'
                }`
              }
            >
              <Icon className="w-5 h-5 flex-shrink-0 transition-transform duration-150 group-hover:scale-110" />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* User section */}
        <div className="px-3 py-4 border-t border-dark-400 space-y-1">
          {/* User card */}
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-dark-600 transition-all duration-200 hover:bg-dark-500">
            <Avatar name={user?.userName} size="sm" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{user?.userName}</p>
              <p className="text-xs text-slate-400 truncate">{user?.email}</p>
            </div>
          </div>
          {/* Settings button */}
          <button
            onClick={() => setSettingsOpen(true)}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:text-white hover:bg-dark-500 hover:translate-x-[2px] transition-all duration-200 ease-notion"
          >
            <Settings className="w-5 h-5" />
            Cài đặt
          </button>
          {/* Logout button */}
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:text-red-400 hover:bg-red-900/20 hover:translate-x-[2px] transition-all duration-200 ease-notion"
          >
            <LogOut className="w-5 h-5" />
            Đăng xuất
          </button>
        </div>
      </aside>

      {/* ── Main ─────────────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className="h-14 bg-dark-800 border-b border-dark-400 flex items-center justify-between px-4 flex-shrink-0">
          <button
            className="lg:hidden p-2 text-slate-400 hover:text-white transition-colors duration-150 active:scale-90"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex-1" />
          <div className="flex items-center gap-2">
            <NotificationBell />
          </div>
        </header>

        {/* Page content — wrapped with PageTransition */}
        <main className="flex-1 overflow-y-auto">
          <div className="p-6">
            <PageTransition>
              <Outlet />
            </PageTransition>
          </div>
        </main>
      </div>

      {/* Settings panel */}
      <SettingsPanel isOpen={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  );
}
