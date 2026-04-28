import React, { useState, useEffect } from 'react';
import { BookOpen, Plus, Calendar, Building2 } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

const statusColors = { ongoing: 'badge-blue', completed: 'badge-green', terminated: 'badge-red' };

export default function InternshipsPage() {
  const { user } = useAuth();
  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [students, setStudents] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [form, setForm] = useState({ studentId: '', companyId: '', role: '', startDate: '', endDate: '', stipend: '', status: 'ongoing', mentorName: '' });

  useEffect(() => {
    fetchInternships();
    if (user?.role === 'admin') { fetchStudents(); fetchCompanies(); }
  }, []);

  const fetchInternships = async () => { try { const res = await api.get('/internships'); setInternships(res.data.internships || []); } catch {} finally { setLoading(false); } };
  const fetchStudents = async () => { try { const res = await api.get('/admin/students'); setStudents(res.data.students || []); } catch {} };
  const fetchCompanies = async () => { try { const res = await api.get('/admin/companies'); setCompanies(res.data.companies || []); } catch {} };

  const submit = async (e) => {
    e.preventDefault();
    try { await api.post('/internships', { ...form, stipend: parseFloat(form.stipend) || 0 }); toast.success('Internship added!'); setShowForm(false); fetchInternships(); } catch (e) { toast.error(e.message || 'Failed'); }
  };

  const updateStatus = async (id, status) => {
    try { await api.put(`/internships/${id}`, { status }); toast.success('Updated!'); fetchInternships(); } catch (e) { toast.error(e.message || 'Failed'); }
  };

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex items-center justify-between">
        <h1 className="page-title mb-0">Internships</h1>
        {user?.role === 'admin' && <button onClick={() => setShowForm(true)} className="btn-primary"><Plus className="w-4 h-4" />Add Internship</button>}
      </div>

      {loading ? <div className="flex justify-center h-32 items-center"><div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" /></div> : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {internships.map(i => (
            <div key={i.id} className="card hover:border-gray-700 transition-all">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-blue-900 rounded-xl flex items-center justify-center"><BookOpen className="w-5 h-5 text-blue-400" /></div>
                <div>
                  <p className="font-semibold text-white text-sm">{i.role}</p>
                  <p className="text-xs text-gray-400">{i.student?.user?.name}</p>
                </div>
                <span className={`badge ${statusColors[i.status]} ml-auto`}>{i.status}</span>
              </div>
              <div className="space-y-1.5 text-xs text-gray-500">
                <p className="flex items-center gap-2"><Building2 className="w-3 h-3" />{i.company?.name}</p>
                <p className="flex items-center gap-2"><Calendar className="w-3 h-3" />{i.startDate ? new Date(i.startDate).toLocaleDateString() : '-'} → {i.endDate ? new Date(i.endDate).toLocaleDateString() : '-'}</p>
                {i.stipend && <p>💰 ₹{i.stipend.toLocaleString()}/month</p>}
                {i.mentorName && <p>👤 Mentor: {i.mentorName}</p>}
              </div>
              {user?.role === 'admin' && i.status === 'ongoing' && (
                <button onClick={() => updateStatus(i.id, 'completed')} className="btn-success text-xs py-1.5 w-full mt-3">Mark Complete</button>
              )}
            </div>
          ))}
          {internships.length === 0 && <div className="col-span-3 text-center py-16 text-gray-500">No internships found</div>}
        </div>
      )}

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h2 className="text-lg font-bold text-white">Add Internship</h2><button onClick={() => setShowForm(false)} className="btn-ghost p-1">✕</button></div>
            <form onSubmit={submit}>
              <div className="modal-body space-y-3">
                <div><label className="label">Student</label><select className="select" value={form.studentId} onChange={e => setForm({ ...form, studentId: e.target.value })} required><option value="">Select Student</option>{students.map(s => <option key={s.id} value={s.id}>{s.user?.name} ({s.rollNumber})</option>)}</select></div>
                <div><label className="label">Company</label><select className="select" value={form.companyId} onChange={e => setForm({ ...form, companyId: e.target.value })} required><option value="">Select Company</option>{companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
                <div><label className="label">Role</label><input className="input" placeholder="Frontend Developer Intern" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} required /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><label className="label">Start Date</label><input type="date" className="input" value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })} /></div>
                  <div><label className="label">End Date</label><input type="date" className="input" value={form.endDate} onChange={e => setForm({ ...form, endDate: e.target.value })} /></div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div><label className="label">Stipend (₹/month)</label><input type="number" className="input" placeholder="15000" value={form.stipend} onChange={e => setForm({ ...form, stipend: e.target.value })} /></div>
                  <div><label className="label">Mentor Name</label><input className="input" placeholder="Raj Sharma" value={form.mentorName} onChange={e => setForm({ ...form, mentorName: e.target.value })} /></div>
                </div>
              </div>
              <div className="modal-footer"><button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button><button type="submit" className="btn-primary">Add</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
