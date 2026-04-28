import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/AdminDashboard';
import StudentDashboard from './pages/StudentDashboard';
import CompanyDashboard from './pages/CompanyDashboard';
import StudentsPage from './pages/StudentsPage';
import CompaniesPage from './pages/CompaniesPage';
import JobsPage from './pages/JobsPage';
import InternshipsPage from './pages/InternshipsPage';
import PlacementsPage from './pages/PlacementsPage';
import InterviewsPage from './pages/InterviewsPage';
import DocumentsPage from './pages/DocumentsPage';
import ReportsPage from './pages/ReportsPage';
import ProfilePage from './pages/ProfilePage';
import SkillGapPage from './pages/SkillGapPage';
import ApplicationsPage from './pages/ApplicationsPage';
import Messages from './pages/Messages';

const PrivateRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-gray-400 text-sm">Loading...</p>
      </div>
    </div>
  );
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
};

const DashboardRedirect = () => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'admin') return <Navigate to="/admin" replace />;
  if (user.role === 'student') return <Navigate to="/student" replace />;
  if (user.role === 'company') return <Navigate to="/company" replace />;
  return <Navigate to="/login" replace />;
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
            <Route index element={<DashboardRedirect />} />
            {/* Admin */}
            <Route path="admin" element={<PrivateRoute roles={['admin']}><AdminDashboard /></PrivateRoute>} />
            <Route path="students" element={<PrivateRoute roles={['admin']}><StudentsPage /></PrivateRoute>} />
            <Route path="companies" element={<PrivateRoute roles={['admin']}><CompaniesPage /></PrivateRoute>} />
            <Route path="reports" element={<PrivateRoute roles={['admin']}><ReportsPage /></PrivateRoute>} />
            <Route path="applications" element={<PrivateRoute roles={['admin']}><ApplicationsPage /></PrivateRoute>} />
            {/* Student */}
            <Route path="student" element={<PrivateRoute roles={['student']}><StudentDashboard /></PrivateRoute>} />
            <Route path="skill-gap" element={<PrivateRoute roles={['student']}><SkillGapPage /></PrivateRoute>} />
            {/* Company */}
            <Route path="company" element={<PrivateRoute roles={['company']}><CompanyDashboard /></PrivateRoute>} />
            {/* Shared */}
            <Route path="jobs" element={<PrivateRoute><JobsPage /></PrivateRoute>} />
            <Route path="internships" element={<PrivateRoute><InternshipsPage /></PrivateRoute>} />
            <Route path="placements" element={<PrivateRoute><PlacementsPage /></PrivateRoute>} />
            <Route path="interviews" element={<PrivateRoute><InterviewsPage /></PrivateRoute>} />
            <Route path="documents" element={<PrivateRoute><DocumentsPage /></PrivateRoute>} />
            <Route path="profile" element={<PrivateRoute><ProfilePage /></PrivateRoute>} />
            <Route path="messages" element={<PrivateRoute><Messages /></PrivateRoute>} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
