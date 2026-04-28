import React, { useState, useEffect } from 'react';
import { GraduationCap, Plus, IndianRupee, Building2, Calendar } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

const statusColors = { offered: 'badge-yellow', accepted: 'badge-green', joined: 'badge-purple', declined: 'badge-red' };

export default function PlacementsPage() {
  const { user } = useAuth();
  const [placements, setPlacements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [students, setStudents] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [form, setForm] = useState({ studentId: '', companyId: '', role: '', salary: '', offerDate: '', joiningDate: '', status: 'offered' });

  useEffect(() => {
    fetchPlacements();
    if (user?.role === 'admin') { fetchStudents(); fetchCompanies(); }
  }, []);

  const fetchPlacements = async () => { try { const res = await api.get('/placements'); setPlacements(res.data.placements || []); } catch {} finally { setLoading(false); } };
  const fetchStudents = async () => { try { const res = await api.get('/admin/students'); setStudents(res.data.students || []); } catch {} };
  const fetchCompanies = async () => { try { const res = await api.get('/admin/companies'); setCompanies(res.data.companies || []); } catch {} };

  const submit = async (e) => {
    e.preventDefault();
    try { await api.post('/placements', { ...form, salary: parseFloat(form.salary) || 0 }); toast.success('Placement added!'); setShowForm(false); fetchPlacements(); } catch (e) { toast.error(e.message || 'Failed'); }
  };

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex items-center justify-between">
        <h1 className="page-title mb-0">Placements</h1>
        {user?.role === 'admin' && <button onClick={() => setShowForm(true)} className="btn-primary"><Plus className="w-4 h-4" />Add Placement</button>}
      </div>

      {loading ? <div className="flex justify-center h-32 items-center"><div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" /></div> : (
        <div className="table-wrapper">
          <table className="table">
            <thead><tr><th>Student</th><th>Company</th><th>Role</th><th>Package</th><th>Offer Date</th><th>Status</th></tr></thead>
            <tbody>
              {placements.map(p => (
                <tr key={p.id}>
                  <td>
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-green-900 rounded-full flex items-center justify-center text-green-300 font-semibold text-sm">{p.student?.user?.name?.charAt(0)}</div>
                      <div><p className="font-medium text-white text-sm">{p.student?.user?.name}</p><p className="text-xs text-gray-500">{p.student?.user?.email}</p></div>
                    </div>
                  </td>
                  <td><div className="flex items-center gap-2"><Building2 className="w-4 h-4 text-gray-500" /><span className="text-sm">{p.company?.name}</span></div></td>
                  <td className="text-sm text-gray-300">{p.role}</td>
                  <td><div className="flex items-center gap-1 text-green-400 font-semibold"><IndianRupee className="w-3 h-3" />{p.salary} LPA</div></td>
                  <td className="text-xs text-gray-500">{p.offerDate ? new Date(p.offerDate).toLocaleDateString() : '-'}</td>
                  <td><span className={`badge ${statusColors[p.status]}`}>{p.status}</span></td>
                </tr>
              ))}
              {placements.length === 0 && <tr><td colSpan={6} className="text-center py-12 text-gray-500">No placements recorded</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h2 className="text-lg font-bold text-white">Add Placement</h2><button onClick={() => setShowForm(false)} className="btn-ghost p-1">✕</button></div>
            <form onSubmit={submit}>
              <div className="modal-body space-y-3">
                <div><label className="label">Student</label><select className="select" value={form.studentId} onChange={e => setForm({ ...form, studentId: e.target.value })} required><option value="">Select Student</option>{students.map(s => <option key={s.id} value={s.id}>{s.user?.name}</option>)}</select></div>
                <div><label className="label">Company</label><select className="select" value={form.companyId} onChange={e => setForm({ ...form, companyId: e.target.value })} required><option value="">Select Company</option>{companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
                <div><label className="label">Role</label><input className="input" placeholder="Software Developer" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} required /></div>
                <div><label className="label">Salary (LPA)</label><input type="number" step="0.1" className="input" placeholder="12" value={form.salary} onChange={e => setForm({ ...form, salary: e.target.value })} required /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><label className="label">Offer Date</label><input type="date" className="input" value={form.offerDate} onChange={e => setForm({ ...form, offerDate: e.target.value })} /></div>
                  <div><label className="label">Joining Date</label><input type="date" className="input" value={form.joiningDate} onChange={e => setForm({ ...form, joiningDate: e.target.value })} /></div>
                </div>
                <div><label className="label">Status</label><select className="select" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}><option value="offered">Offered</option><option value="accepted">Accepted</option><option value="joined">Joined</option><option value="declined">Declined</option></select></div>
              </div>
              <div className="modal-footer"><button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button><button type="submit" className="btn-primary">Add</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
