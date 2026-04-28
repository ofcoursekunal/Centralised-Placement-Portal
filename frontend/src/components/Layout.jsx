import React, { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  LayoutDashboard, Users, Building2, Briefcase, GraduationCap, FileText,
  Bell, LogOut, Menu, X, ChevronRight, UserCircle, BarChart3,
  Calendar, FileCheck, Lightbulb, BookOpen, Target, Sun, Moon, MessageSquare
} from 'lucide-react';
import NotificationBell from './NotificationBell';
import Chatbot from './Chatbot';

const getNavItems = (role) => {
  const admin = [
    { to: '/admin', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/students', icon: Users, label: 'Students' },
    { to: '/companies', icon: Building2, label: 'Companies' },
    { to: '/jobs', icon: Briefcase, label: 'Jobs' },
    { to: '/applications', icon: FileText, label: 'Applications' },
    { to: '/internships', icon: BookOpen, label: 'Internships' },
    { to: '/placements', icon: GraduationCap, label: 'Placements' },
    { to: '/interviews', icon: Calendar, label: 'Interviews' },
    { to: '/documents', icon: FileCheck, label: 'Documents' },
    { to: '/reports', icon: BarChart3, label: 'Reports' },
  ];
  const student = [
    { to: '/student', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/jobs', icon: Briefcase, label: 'Browse Jobs' },
    { to: '/internships', icon: BookOpen, label: 'Internships' },
    { to: '/placements', icon: GraduationCap, label: 'Placements' },
    { to: '/interviews', icon: Calendar, label: 'Interviews' },
    { to: '/documents', icon: FileCheck, label: 'Documents' },
    { to: '/skill-gap', icon: Target, label: 'Skill Gap' },
    { to: '/messages', icon: MessageSquare, label: 'Messages' },
  ];
  const company = [
    { to: '/company', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/students', icon: Users, label: 'Students' },
    { to: '/jobs', icon: Briefcase, label: 'Manage Jobs' },
    { to: '/interviews', icon: Calendar, label: 'Interviews' },
    { to: '/internships', icon: BookOpen, label: 'Internships' },
    { to: '/messages', icon: MessageSquare, label: 'Messages' },
  ];
  return { admin, student, company }[role] || [];
};

export default function Layout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navItems = getNavItems(user?.role);

  const handleLogout = () => { logout(); navigate('/login'); };

  const [isDark, setIsDark] = useState(() => !document.body.classList.contains('light'));

  React.useEffect(() => {
    const saved = localStorage.getItem('theme');
    if (saved === 'light') {
      document.body.classList.add('light');
      setIsDark(false);
    }
  }, []);

  const toggleTheme = () => {
    if (document.body.classList.contains('light')) {
      document.body.classList.remove('light');
      setIsDark(true);
      localStorage.setItem('theme', 'dark');
    } else {
      document.body.classList.add('light');
      setIsDark(false);
      localStorage.setItem('theme', 'light');
    }
  };

  const roleColors = { admin: 'from-purple-600 to-indigo-600', student: 'from-blue-600 to-cyan-600', company: 'from-emerald-600 to-teal-600' };
  const roleLabels = { admin: 'Administrator', student: 'Student', company: 'Company' };

  const Sidebar = ({ mobile = false }) => (
    <div className={`flex flex-col h-full ${mobile ? '' : 'w-64'}`}>
      {/* Logo */}
      <div className="p-6 border-b border-gray-800">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${roleColors[user?.role]} flex items-center justify-center shadow-lg`}>
            <GraduationCap className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-white text-sm">Placement Portal</h1>
            <p className="text-xs text-gray-500">{roleLabels[user?.role]}</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {navItems.map(({ to, icon: Icon, label }) => {
          const active = location.pathname === to;
          return (
            <Link key={to} to={to} onClick={() => setSidebarOpen(false)} className={active ? 'sidebar-item-active' : 'sidebar-item-inactive'}>
              <Icon className="w-5 h-5 flex-shrink-0" />
              <span>{label}</span>
              {active && <ChevronRight className="w-4 h-4 ml-auto" />}
            </Link>
          );
        })}
      </nav>

      {/* User Footer */}
      <div className="p-4 border-t border-gray-800">
        <div className="flex items-center gap-3 mb-3">
          <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${roleColors[user?.role]} flex items-center justify-center text-white font-semibold text-sm flex-shrink-0`}>
            {user?.name?.charAt(0)?.toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">{user?.name}</p>
            <p className="text-xs text-gray-500 truncate">{user?.email}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Link to="/profile" className="btn-ghost flex-1 justify-center text-xs py-1.5" onClick={() => setSidebarOpen(false)}>
            <UserCircle className="w-4 h-4" /> Profile
          </Link>
          <button onClick={handleLogout} className="btn-ghost flex-1 justify-center text-xs py-1.5 text-red-400 hover:text-red-300 hover:bg-red-900/20">
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-gray-950 overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 bg-gray-900 border-r border-gray-800 flex-shrink-0">
        <Sidebar />
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setSidebarOpen(false)} />
          <div className="absolute left-0 top-0 h-full w-72 bg-gray-900 border-r border-gray-800 animate-slide-up">
            <button onClick={() => setSidebarOpen(false)} className="absolute top-4 right-4 btn-ghost p-1"><X className="w-5 h-5" /></button>
            <Sidebar mobile />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Bar */}
        <header className="flex items-center justify-between h-16 px-6 bg-gray-900 border-b border-gray-800 flex-shrink-0">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden btn-ghost p-1">
            <Menu className="w-5 h-5" />
          </button>
          <div className="hidden lg:block">
            <span className="text-sm text-gray-500">Welcome back, <span className="text-white font-medium">{user?.name}</span> 👋</span>
          </div>
          <div className="flex items-center gap-3 ml-auto">
            <button onClick={toggleTheme} className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800/50 transition-colors" title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}>
              {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <Link to="/messages" className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800/50 transition-colors" title="Messages">
              <MessageSquare className="w-5 h-5" />
            </Link>
            <NotificationBell />
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6 relative">
          <div className="animate-fade-in">
            <Outlet />
          </div>
          
          {/* Chatbot specific to Student Role */}
          {user?.role === 'student' && <Chatbot />}
        </main>
      </div>
    </div>
  );
}
