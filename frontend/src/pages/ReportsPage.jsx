import React, { useState, useEffect } from 'react';
import { Download, BarChart3, TrendingUp, IndianRupee, GraduationCap, BookOpen } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell } from 'recharts';
import api from '../api/axios';
import toast from 'react-hot-toast';

const COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444'];

export default function ReportsPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { api.get('/reports/stats').then(r => setStats(r.data.stats)).catch(() => {}).finally(() => setLoading(false)); }, []);

  const downloadCSV = async (type) => {
    try {
      const res = await api.get(`/reports/${type}/csv`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url; link.setAttribute('download', `${type}_report.csv`); document.body.appendChild(link); link.click(); link.remove();
      window.URL.revokeObjectURL(url);
      toast.success('CSV downloaded!');
    } catch { toast.error('Download failed'); }
  };

  const byCompanyData = stats?.byCompany ? Object.entries(stats.byCompany).map(([name, count]) => ({ name, count })) : [];
  const byIndustryData = stats?.byIndustry ? Object.entries(stats.byIndustry).map(([name, value]) => ({ name, value })) : [];

  if (loading) return <div className="flex justify-center h-64 items-center"><div className="w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-6 animate-slide-up">
      <h1 className="page-title">Reports & Analytics</h1>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Placement Rate', value: `${stats?.placementRate || 0}%`, icon: TrendingUp, color: 'bg-green-600' },
          { label: 'Avg Package', value: `₹${stats?.avgSalary || 0} LPA`, icon: IndianRupee, color: 'bg-blue-600' },
          { label: 'Highest Package', value: `₹${stats?.maxSalary || 0} LPA`, icon: BarChart3, color: 'bg-purple-600' },
          { label: 'Total Placed', value: stats?.placedCount || 0, icon: GraduationCap, color: 'bg-amber-600' },
        ].map(c => (
          <div key={c.label} className="stat-card">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${c.color}`}><c.icon className="w-5 h-5 text-white" /></div>
            <div><p className="text-xl font-bold text-white">{c.value}</p><p className="text-xs text-gray-400">{c.label}</p></div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="section-title">Placements by Company</h3>
          {byCompanyData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={byCompanyData}><CartesianGrid strokeDasharray="3 3" stroke="#1f2937" /><XAxis dataKey="name" tick={{ fill: '#9ca3af', fontSize: 10 }} /><YAxis tick={{ fill: '#9ca3af', fontSize: 11 }} /><Tooltip contentStyle={{ background: '#111827', border: '1px solid #374151', borderRadius: 8, color: '#f9fafb' }} /><Bar dataKey="count" fill="#3b82f6" radius={[6, 6, 0, 0]} /></BarChart>
            </ResponsiveContainer>
          ) : <div className="h-48 flex items-center justify-center text-gray-600 text-sm">No placement data</div>}
        </div>

        <div className="card">
          <h3 className="section-title">By Industry</h3>
          {byIndustryData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart><Pie data={byIndustryData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false} fontSize={10}>{byIndustryData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip contentStyle={{ background: '#111827', border: '1px solid #374151', borderRadius: 8, color: '#f9fafb' }} /></PieChart>
            </ResponsiveContainer>
          ) : <div className="h-48 flex items-center justify-center text-gray-600 text-sm">No industry data</div>}
        </div>
      </div>

      {/* CSV Downloads */}
      <div className="card">
        <h3 className="section-title">Download Reports</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-gray-800 rounded-xl flex items-center justify-between">
            <div><p className="font-medium text-white">Placements Report</p><p className="text-xs text-gray-500">Student placement data as CSV</p></div>
            <button onClick={() => downloadCSV('placements')} className="btn-primary text-sm"><Download className="w-4 h-4" />Download</button>
          </div>
          <div className="p-4 bg-gray-800 rounded-xl flex items-center justify-between">
            <div><p className="font-medium text-white">Internships Report</p><p className="text-xs text-gray-500">Internship details as CSV</p></div>
            <button onClick={() => downloadCSV('internships')} className="btn-primary text-sm"><Download className="w-4 h-4" />Download</button>
          </div>
        </div>
      </div>
    </div>
  );
}
