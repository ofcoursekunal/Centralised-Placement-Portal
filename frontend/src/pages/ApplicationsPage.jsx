import React, { useState, useEffect } from 'react';
import { FileText, Search } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

const statusColors = { applied: 'badge-blue', shortlisted: 'badge-yellow', interviewed: 'badge-purple', selected: 'badge-green', rejected: 'badge-red' };

export default function ApplicationsPage() {
  const { user } = useAuth();
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => { fetchApps(); }, []);
  const fetchApps = async () => {
    try { const res = await api.get('/applications/all'); setApps(res.data.applications || []); } catch {} finally { setLoading(false); }
  };
  const updateStatus = async (id, status) => {
    try { await api.put(`/applications/${id}/status`, { status }); toast.success('Updated!'); fetchApps(); } catch (e) { toast.error(e.message || 'Failed'); }
  };

  const filtered = filter ? apps.filter(a => a.status === filter) : apps;

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex items-center justify-between">
        <h1 className="page-title mb-0">All Applications</h1>
        <span className="badge-gray badge">{apps.length} total</span>
      </div>

      <div className="flex gap-3 flex-wrap">
        {['', 'applied', 'shortlisted', 'interviewed', 'selected', 'rejected'].map(s => (
          <button key={s} onClick={() => setFilter(s)} className={`btn text-xs py-1.5 ${filter === s ? 'btn-primary' : 'btn-secondary'}`}>
            {s || 'All'} ({s ? apps.filter(a => a.status === s).length : apps.length})
          </button>
        ))}
      </div>

      {loading ? <div className="flex justify-center h-32 items-center"><div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" /></div> : (
        <div className="table-wrapper">
          <table className="table">
            <thead><tr><th>Student</th><th>Job</th><th>Company</th><th>Applied At</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {filtered.map(a => (
                <tr key={a.id}>
                  <td>
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 bg-blue-900 rounded-full flex items-center justify-center text-blue-300 text-xs font-semibold">{a.student?.user?.name?.charAt(0)}</div>
                      <div><p className="text-sm text-white">{a.student?.user?.name}</p><p className="text-xs text-gray-500">{a.student?.user?.email}</p></div>
                    </div>
                  </td>
                  <td className="text-sm text-gray-300">{a.job?.title}</td>
                  <td className="text-sm text-gray-400">{a.job?.company?.name}</td>
                  <td className="text-xs text-gray-500">{new Date(a.createdAt).toLocaleDateString()}</td>
                  <td><span className={`badge ${statusColors[a.status]}`}>{a.status}</span></td>
                  <td>
                    <select className="select text-xs py-1 pr-7 w-32" value={a.status} onChange={e => updateStatus(a.id, e.target.value)}>
                      {['applied', 'shortlisted', 'interviewed', 'selected', 'rejected'].map(s => <option key={s} value={s} className="capitalize">{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={6} className="text-center py-12 text-gray-500">No applications found</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
