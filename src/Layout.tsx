import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, NavLink, useLocation } from 'react-router-dom';
import { useAppContext } from './store';
import { LayoutDashboard, Wallet, TrendingUp, Target, LogOut, Menu, X, Settings as SettingsIcon, Flag, LineChart } from 'lucide-react';
import { useState } from 'react';

import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import Expenses from './pages/Expenses';
import Income from './pages/Income';
import Budget from './pages/Budget';
import SettingsPage from './pages/Settings';
import Goals from './pages/Goals';
import Reports from './pages/Reports';
import Chatbot from './components/Chatbot';

const Sidebar = () => {
  const { logout, user } = useAppContext();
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
    `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-sm font-medium ${
      isActive ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
    }`;

  return (
    <>
      <button 
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-slate-900 text-white rounded-lg shadow-md border border-slate-800"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      <div className={`fixed inset-y-0 left-0 z-40 w-64 bg-slate-950 border-r border-slate-800 transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex flex-col h-full p-5">
          <div className="flex items-center gap-3 mb-8 px-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center text-white font-bold shadow-sm">
              FS
            </div>
            <span className="text-lg font-bold tracking-tight text-white">FinSight</span>
          </div>

          <nav className="flex-1 flex flex-col gap-1.5 mt-2">
            <div className="px-3 mb-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">Main Menu</div>
            {links.map(link => (
              <NavLink key={link.to} to={link.to} className={navClass} onClick={() => setIsOpen(false)}>
                {link.icon}
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="border-t border-slate-800/60 pt-5 mt-5">
            <div className="flex items-center gap-3 px-3 py-2 mb-2 rounded-lg bg-slate-900 border border-slate-800">
              <div className="w-8 h-8 rounded-full bg-slate-800 text-slate-300 border border-slate-700 flex items-center justify-center font-semibold text-xs">
                {user?.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 truncate">
                <p className="text-sm font-medium text-slate-200 truncate">{user?.name}</p>
                <p className="text-xs text-slate-500 truncate">{user?.email}</p>
              </div>
            </div>
            <button 
              onClick={logout}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-400 hover:bg-slate-900 hover:text-white transition-colors text-sm font-medium"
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

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAppContext();
  if (!user) return <Navigate to="/auth" />;
  
  return (
    <div className="min-h-screen bg-slate-50 flex">
      <Sidebar />
      <main className="flex-1 lg:ml-64 p-6 lg:p-10 transition-all overflow-x-hidden pt-20 lg:pt-10">
        <div className="max-w-6xl mx-auto w-full pb-24 lg:pb-0 relative">
          {children}
        </div>
      </main>
      <Chatbot />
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
