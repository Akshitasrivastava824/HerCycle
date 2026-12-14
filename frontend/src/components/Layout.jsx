import React, { useEffect, useState } from 'react';
import SmartCareNotifications from './SmartCareNotifications';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LayoutDashboard,
  Droplets,
  HeartPulse,
  Search,
  BarChart3,
  Calendar as CalendarIcon,
  User,
  Menu,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { HerCycleBrandMark } from './Illustrations';
import AiAssistantDrawer from './AiAssistantDrawer';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/periods', label: 'Period Tracker', icon: Droplets },
  { to: '/symptoms', label: 'Pain & Symptoms', icon: HeartPulse },
  { to: '/calendar', label: 'Calendar', icon: CalendarIcon },
  { to: '/search', label: 'Search & Filter', icon: Search },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/manual', label: 'User Manual', icon: BookOpen },
  { to: '/profile', label: 'Profile & Settings', icon: User },
];

export default function Layout() {
  const { user, authPopup, clearAuthPopup } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [sidebarWidth, setSidebarWidth] = useState(() => {
    const saved = Number(localStorage.getItem('hercycle_sidebar_width'));
    return saved >= 200 && saved <= 420 ? saved : 280;
  });
  const [isResizingSidebar, setIsResizingSidebar] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('hercycle_sidebar_width', String(sidebarWidth));
  }, [sidebarWidth]);

  const startResizingSidebar = (e) => {
    e.preventDefault();
    setIsResizingSidebar(true);
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';

    const onMouseMove = (moveEvent) => {
      const next = moveEvent.clientX;
      if (next < 140) {
        setCollapsed(true);
      } else {
        setCollapsed(false);
        setSidebarWidth(Math.min(420, Math.max(200, next)));
      }
    };

    const onMouseUp = () => {
      setIsResizingSidebar(false);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  const currentNav = navItems.find((item) => item.to === location.pathname) || navItems[0];

  const renderLinks = (isCollapsed = false, onNavigate) => (
    <nav className="space-y-2 px-4">
      {navItems.map(({ to, label, icon: Icon }) => {
        const isActive = location.pathname === to;
        return (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            title={isCollapsed ? label : undefined}
            className={`relative flex items-center ${
              isCollapsed ? 'justify-center px-2.5' : 'gap-3.5 px-4'
            } py-3 rounded-xl text-sm font-semibold transition-colors ${
              isActive ? 'text-white' : 'text-slate-600 hover:bg-lavender-50/70 hover:text-lavender-800'
            }`}
          >
            {isActive && (
              <motion.span
                layoutId="activeNavPill"
                transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                className="absolute inset-0 rounded-xl hercycle-gradient shadow-glow"
              />
            )}
            <Icon className="w-[18px] h-[18px] shrink-0 relative z-10" />
            {!isCollapsed && <span className="relative z-10 truncate">{label}</span>}
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen flex flex-col lg:flex-row w-full">
      {/* Desktop Wider Collapsible & Resizable Sidebar (No bottom ID or Logout) */}
      <aside
        style={{ width: collapsed ? 88 : sidebarWidth }}
        className={`hidden lg:flex lg:flex-col hercycle-sidebar backdrop-blur-xl sticky top-0 h-screen shrink-0 relative ${
          isResizingSidebar ? '' : 'transition-all duration-300'
        }`}
      >
        {/* Draggable Right Resize Handle (Pull / Push) */}
        <div
          onMouseDown={startResizingSidebar}
          title="Drag left or right to resize sidebar"
          className="hidden lg:flex items-center justify-center absolute right-0 top-0 bottom-0 w-2 cursor-col-resize z-30 group hover:bg-lavender-400/25 active:bg-lavender-500/35 transition-colors"
        >
          <span className="w-1 h-10 rounded-full bg-lavender-300 group-hover:bg-lavender-600 transition-colors" />
        </div>
        {/* Brand Header */}
        <div className={`p-6 flex items-center ${collapsed ? 'justify-center' : 'justify-between'}`}>
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl hercycle-gradient flex items-center justify-center text-white shadow-glow shrink-0">
              <HerCycleBrandMark className="w-6 h-6" />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <h1 className="text-xl font-extrabold text-lavender-900 tracking-tight leading-none">HerCycle</h1>
                <p className="text-[11px] font-medium text-lavender-600 mt-1">Women's Health Suite</p>
              </div>
            )}
          </div>
          {!collapsed && (
            <button
              onClick={() => setCollapsed(true)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-lavender-700 hover:bg-lavender-50 transition"
              title="Collapse sidebar"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          )}
        </div>

        {collapsed && (
          <div className="flex justify-center pb-3">
            <button
              onClick={() => setCollapsed(false)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-lavender-700 hover:bg-lavender-50 transition"
              title="Expand sidebar"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="flex-1 overflow-y-auto py-3">{renderLinks(collapsed)}</div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="lg:hidden bg-white/90 backdrop-blur-md border-b border-lavender-100 px-4 py-3 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl hercycle-gradient flex items-center justify-center text-white shadow-sm">
            <HerCycleBrandMark className="w-5 h-5" />
          </div>
          <div>
            <span className="text-lg font-extrabold text-lavender-900 leading-none block">HerCycle</span>
            <span className="text-[10px] text-lavender-600 font-medium">{currentNav.label}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <NavLink
            to="/profile"
            className="w-8 h-8 rounded-full hercycle-soft-gradient border border-lavender-200 flex items-center justify-center text-xs font-bold text-lavender-900 overflow-hidden"
            title={user?.email}
          >
            {user?.avatarUrl ? (
              <img src={user.avatarUrl} alt={user.fullName} className="w-full h-full object-cover" />
            ) : (
              user?.fullName?.[0]?.toUpperCase() || 'U'
            )}
          </NavLink>
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="p-2 rounded-xl text-slate-700 hover:bg-lavender-50 transition"
            aria-label="Toggle navigation"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Animated Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="lg:hidden fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          >
            <motion.div
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="w-76 bg-white h-full p-4 flex flex-col shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-2 pb-4 mb-3 border-b border-lavender-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl hercycle-gradient flex items-center justify-center text-white">
                    <HerCycleBrandMark className="w-5 h-5" />
                  </div>
                  <span className="text-lg font-extrabold text-lavender-900">HerCycle</span>
                </div>
                <button onClick={() => setMobileOpen(false)} className="p-1.5 rounded-lg hover:bg-lavender-50">
                  <X className="w-5 h-5 text-slate-500" />
                </button>
              </div>
              {renderLinks(false, () => setMobileOpen(false))}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content Area with Top User ID Header */}
      <div className="flex-1 min-w-0 flex flex-col w-full">
        {/* Desktop Top Header showing Logged-in User ID */}
        <header className="hidden lg:flex items-center justify-between px-8 xl:px-10 pt-5 pb-1">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {currentNav.label}
          </div>

          <div className="flex items-center gap-3">
            <SmartCareNotifications user={user} />
            <NavLink
              to="/profile"
              className="hercycle-card px-3.5 py-2 flex items-center gap-3 hover:shadow-md transition"
              title="Open Profile & Settings"
            >
              {user?.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.fullName}
                  className="w-8 h-8 rounded-full object-cover ring-2 ring-lavender-200 shrink-0"
                />
              ) : (
                <div className="w-8 h-8 rounded-full hercycle-gradient text-white font-bold flex items-center justify-center text-xs shrink-0">
                  {user?.fullName?.[0]?.toUpperCase() || 'U'}
                </div>
              )}
              <div className="min-w-0 text-left">
                <p className="text-xs font-bold text-slate-900 leading-tight truncate max-w-[180px]">
                  {user?.fullName}
                </p>
                <p className="text-[11px] text-slate-500 leading-tight truncate max-w-[180px]">
                  {user?.email}
                </p>
              </div>
            </NavLink>
          </div>
        </header>

        <main className="flex-1 min-w-0 w-full px-4 sm:px-6 lg:px-8 xl:px-10 py-5 lg:py-6">
          <Outlet />
        </main>
      </div>

      {/* Login / Sign-Up Welcome Modal Popup */}
      <AnimatePresence>
        {authPopup && authPopup.type !== 'logout' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 14 }}
              transition={{ duration: 0.22 }}
              className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-7 sm:p-8 border border-lavender-100 text-center space-y-4"
            >
              <div className="w-14 h-14 rounded-2xl hercycle-gradient text-white flex items-center justify-center mx-auto shadow-glow">
                <Sparkles className="w-7 h-7" />
              </div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-lavender-900">{authPopup.title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{authPopup.message}</p>
              <button
                type="button"
                onClick={clearAuthPopup}
                className="hercycle-btn-primary w-full py-3 mt-2"
              >
                {authPopup.buttonText || 'OK'}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Brain Icon & Right-Side Docked AI Panel (resizes middle content cleanly) */}
      <AiAssistantDrawer open={aiOpen} setOpen={setAiOpen} />
    </div>
  );
}
