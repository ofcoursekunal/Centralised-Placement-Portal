import React, { useState, useEffect } from 'react';
import { Users, Building2, GraduationCap, BookOpen, Briefcase, TrendingUp, FileText, CheckCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend, LineChart, Line } from 'recharts';
import api from '../api/axios';

const COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#06b6d4'];

const StatCard = ({ icon: Icon, label, value, color, sub }) => (
  <div className="stat-card">
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
      <Icon className="w-6 h-6 text-white" />
    </div>
    <div>
      <p className="text-2xl font-bold text-white">{value}</p>
      <p className="text-sm text-gray-400">{label}</p>
      {sub && <p className="text-xs text-green-400 mt-0.5">{sub}</p>}
    </div>
  </div>
);

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [reportStats, setReportStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [s, r] = await Promise.all([api.get('/admin/stats'), api.get('/reports/stats')]);
        setStats(s.data.stats);
        setReportStats(r.data.stats);
      } catch {} finally { setLoading(false); }
    };
    fetchAll();
  }, []);

  if (loading) return <div className="flex justify-center items-center h-64"><div className="w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" /></div>;

  const byCompanyData = reportStats?.byCompany ? Object.entries(reportStats.byCompany).map(([name, count]) => ({ name, count })) : [];
  const byIndustryData = reportStats?.byIndustry ? Object.entries(reportStats.byIndustry).map(([name, value]) => ({ name, value })) : [];
  const monthlyData = reportStats?.monthlyData ? Object.entries(reportStats.monthlyData).map(([month, placements]) => ({ month, placements })) : [];

  return (
    <div className="space-y-6 animate-slide-up">
      <div>
        <h1 className="page-title">Admin Dashboard</h1>
        <p className="text-gray-400 -mt-4 mb-6">Overview of placement & internship activities</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Total Students" value={stats?.totalStudents || 0} color="bg-blue-600" sub={`${stats?.placedStudents || 0} placed`} />
        <StatCard icon={Building2} label="Companies" value={stats?.totalCompanies || 0} color="bg-purple-600" />
        <StatCard icon={GraduationCap} label="Placements" value={stats?.totalPlacements || 0} color="bg-green-600" sub={`${reportStats?.placementRate || 0}% rate`} />
        <StatCard icon={BookOpen} label="Internships" value={stats?.totalInternships || 0} color="bg-amber-600" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard icon={Briefcase} label="Open Jobs" value={stats?.totalJobs || 0} color="bg-cyan-600" />
        <StatCard icon={FileText} label="Applications" value={stats?.totalApplications || 0} color="bg-rose-600" />
        <StatCard icon={TrendingUp} label="Avg. Package" value={`₹${reportStats?.avgSalary || 0} LPA`} color="bg-indigo-600" sub={`Highest: ₹${reportStats?.maxSalary || 0} LPA`} />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="section-title">Placements by Company</h3>
          {byCompanyData.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={byCompanyData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                <XAxis dataKey="name" tick={{ fill: '#9ca3af', fontSize: 10 }} />
                <YAxis tick={{ fill: '#9ca3af', fontSize: 11 }} />
                <Tooltip contentStyle={{ background: '#111827', border: '1px solid #374151', borderRadius: 8, color: '#f9fafb' }} />
                <Bar dataKey="count" fill="#3b82f6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <div className="h-60 flex items-center justify-center text-gray-600">No data yet</div>}
        </div>

        <div className="card">
          <h3 className="section-title">Industry Distribution</h3>
          {byIndustryData.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={byIndustryData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false} fontSize={11}>
                  {byIndustryData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: '#111827', border: '1px solid #374151', borderRadius: 8, color: '#f9fafb' }} />
              </PieChart>
            </ResponsiveContainer>
          ) : <div className="h-60 flex items-center justify-center text-gray-600">No data yet</div>}
        </div>
      </div>

      {monthlyData.length > 0 && (
        <div className="card">
          <h3 className="section-title">Monthly Placement Trend</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis dataKey="month" tick={{ fill: '#9ca3af', fontSize: 11 }} />
              <YAxis tick={{ fill: '#9ca3af', fontSize: 11 }} />
              <Tooltip contentStyle={{ background: '#111827', border: '1px solid #374151', borderRadius: 8, color: '#f9fafb' }} />
              <Line type="monotone" dataKey="placements" stroke="#3b82f6" strokeWidth={2} dot={{ fill: '#3b82f6' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Quick Facts */}
      <div className="card">
        <h3 className="section-title">Quick Summary</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Placement Rate', value: `${reportStats?.placementRate || 0}%`, color: 'text-green-400' },
            { label: 'Avg Package', value: `₹${reportStats?.avgSalary || 0} LPA`, color: 'text-blue-400' },
            { label: 'Highest Package', value: `₹${reportStats?.maxSalary || 0} LPA`, color: 'text-purple-400' },
            { label: 'Overall Students', value: stats?.totalStudents || 0, color: 'text-amber-400' },
          ].map(item => (
            <div key={item.label} className="bg-gray-800/50 rounded-xl p-4 text-center">
              <p className={`text-2xl font-bold ${item.color}`}>{item.value}</p>
              <p className="text-xs text-gray-500 mt-1">{item.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
