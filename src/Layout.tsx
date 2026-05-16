import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, NavLink, useLocation } from 'react-router-dom';
import { useAppContext } from './store';
import { useTheme } from './theme';
import { LayoutDashboard, Wallet, TrendingUp, Target, LogOut, Menu, X, Settings as SettingsIcon, Flag, LineChart, Sun, Moon } from 'lucide-react';
import { useState, useEffect } from 'react';

import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import Expenses from './pages/Expenses';
import Income from './pages/Income';
import Budget from './pages/Budget';
import SettingsPage from './pages/Settings';
import Goals from './pages/Goals';
import Reports from './pages/Reports';
import Chatbot from './components/Chatbot';
import ToastContainer from './components/Toast';

const Sidebar = () => {
  const { logout, user } = useAppContext();
  const { theme, toggleTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);

  const links = [
    { to: "/", icon: <LayoutDashboard size={20} />, label: "Dashboard" },
    { to: "/expenses", icon: <Wallet size={20} />, label: "Expenses" },
    { to: "/income", icon: <TrendingUp size={20} />, label: "Income" },
    { to: "/budget", icon: <Target size={20} />, label: "Budget" },
    { to: "/goals", icon: <Flag size={20} />, label: "Goals" },
    { to: "/reports", icon: <LineChart size={20} />, label: "Reports" },
    { to: "/settings", icon: <SettingsIcon size={20} />, label: "Settings" },
  ];

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-[var(--duration-fast)] ease-[var(--ease-out)] text-sm font-medium ${
      isActive
        ? 'bg-[var(--sidebar-active-bg)] text-[var(--sidebar-active-text)]'
        : 'text-[var(--sidebar-text)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
    }`;

  return (
    <>
      <button
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-[var(--sidebar-bg)] text-[var(--text-primary)] rounded-lg shadow-md border border-[var(--sidebar-border)] transition-transform duration-[var(--duration-fast)] ease-[var(--ease-out)] active:scale-95"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Toggle navigation menu"
      >
        {isOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {isOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/40 z-30 animate-fadeIn"
          onClick={() => setIsOpen(false)}
        />
      )}

      <div className={`fixed inset-y-0 left-0 z-40 w-64 bg-[var(--sidebar-bg)] border-r border-[var(--sidebar-border)] transform transition-transform duration-[var(--duration-normal)] ease-[var(--ease-out)] lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex flex-col h-full p-5">
          <div className="flex items-center gap-3 mb-8 px-2">
            <div className="w-8 h-8 rounded-lg bg-[#0052FF] flex items-center justify-center text-white font-bold shadow-sm">
              FS
            </div>
            <span className="text-lg font-bold tracking-tight text-[var(--text-primary)]">FinSight</span>
          </div>

          <nav className="flex-1 flex flex-col gap-1 mt-2">
            <div className="px-3 mb-2 text-xs font-semibold text-[var(--text-tertiary)] uppercase tracking-wider">Main Menu</div>
            {links.map(link => (
              <NavLink key={link.to} to={link.to} className={navClass} onClick={() => setIsOpen(false)}>
                {link.icon}
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="border-t border-[var(--sidebar-border)] pt-5 mt-5">
            <div className="flex items-center gap-3 px-3 py-2 mb-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-primary)]">
              <div className="w-8 h-8 rounded-full bg-[var(--bg-tertiary)] text-[var(--text-secondary)] border border-[var(--border-secondary)] flex items-center justify-center font-semibold text-xs">
                {user?.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 truncate">
                <p className="text-sm font-medium text-[var(--text-primary)] truncate">{user?.name}</p>
                <p className="text-xs text-[var(--text-tertiary)] truncate">{user?.email}</p>
              </div>
            </div>

            <button
              onClick={toggleTheme}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[var(--sidebar-text)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] transition-colors duration-[var(--duration-fast)] text-sm font-medium active:scale-[0.98]"
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            >
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
              {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
            </button>

            <button
              onClick={logout}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[var(--sidebar-text)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] transition-colors duration-[var(--duration-fast)] text-sm font-medium active:scale-[0.98] mt-1"
              aria-label="Logout"
            >
              <LogOut size={18} />
              Logout
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

const PageContent = ({ children }: { children: React.ReactNode }) => {
  const location = useLocation();
  const [key, setKey] = useState(location.pathname);

  useEffect(() => {
    if (location.pathname !== key) {
      setKey(location.pathname);
    }
  }, [location.pathname, key]);

  return (
    <div key={key} className="animate-fadeSlideUp">
      {children}
    </div>
  );
};

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, toasts, removeToast } = useAppContext();
  if (!user) return <Navigate to="/auth" />;

  return (
    <div className="min-h-screen bg-[var(--bg-secondary)] flex">
      <Sidebar />
      <main className="flex-1 lg:ml-64 p-6 lg:p-10 transition-all overflow-x-hidden pt-20 lg:pt-10">
        <div className="max-w-6xl mx-auto w-full pb-24 lg:pb-0 relative">
          <PageContent>{children}</PageContent>
        </div>
      </main>
      <Chatbot />
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </div>
  );
};

export const AppContent = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/auth" element={<Auth />} />
        <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/expenses" element={<ProtectedRoute><Expenses /></ProtectedRoute>} />
        <Route path="/income" element={<ProtectedRoute><Income /></ProtectedRoute>} />
        <Route path="/budget" element={<ProtectedRoute><Budget /></ProtectedRoute>} />
        <Route path="/goals" element={<ProtectedRoute><Goals /></ProtectedRoute>} />
        <Route path="/reports" element={<ProtectedRoute><Reports /></ProtectedRoute>} />
        <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
};
