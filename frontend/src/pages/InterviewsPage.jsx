import React, { useState, useEffect } from 'react';
import { Calendar, Plus, Video, MapPin, Clock } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

const resultColors = { pending: 'badge-yellow', passed: 'badge-green', failed: 'badge-red', 'no-show': 'badge-gray' };

export default function InterviewsPage() {
  const { user, profile } = useAuth();
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [students, setStudents] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState('');
  const [form, setForm] = useState({ studentId: '', companyId: '', applicationId: '', scheduledAt: '', mode: 'online', venue: '', meetingLink: '', round: 'Round 1', notes: '' });

  useEffect(() => {
    fetchInterviews();
    if (user?.role === 'admin') fetchAdminData();
    else if (user?.role === 'company') fetchCompanyData();
  }, []);

  const fetchInterviews = async () => { try { const res = await api.get('/interviews'); setInterviews(res.data.interviews || []); } catch {} finally { setLoading(false); } };
  const fetchAdminData = async () => {
    try {
      const [s, c] = await Promise.all([api.get('/admin/students'), api.get('/admin/companies')]);
      setStudents(s.data.students || []); setCompanies(c.data.companies || []);
    } catch {}
  };
  const fetchCompanyData = async () => {
    try { const res = await api.get('/jobs/my-jobs'); setJobs(res.data.jobs || []); } catch {}
  };
  const fetchJobApplicants = async (jobId) => {
    if (!jobId) return;
    try { const res = await api.get(`/applications/job/${jobId}`); setStudents(res.data.applications?.map(a => ({ ...a.student, applicationId: a.id })) || []); } catch {}
  };

  const submit = async (e) => {
    e.preventDefault();
    const payload = { ...form };
    if (user?.role === 'company') {
      payload.companyId = profile?.id;
    }
    try {
      await api.post('/interviews', payload);
      toast.success('Interview scheduled!'); setShowForm(false); fetchInterviews();
    } catch (e) { toast.error(e.message || 'Failed'); }
  };
  const updateResult = async (id, result) => {
    try { await api.put(`/interviews/${id}`, { result }); toast.success('Updated!'); fetchInterviews(); } catch (e) { toast.error(e.message || 'Failed'); }
  };

  const upcoming = interviews.filter(i => new Date(i.scheduledAt) >= new Date());
  const past = interviews.filter(i => new Date(i.scheduledAt) < new Date());

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex items-center justify-between">
        <h1 className="page-title mb-0">Interviews</h1>
        {(user?.role === 'admin' || user?.role === 'company') && <button onClick={() => setShowForm(true)} className="btn-primary"><Plus className="w-4 h-4" />Schedule Interview</button>}
      </div>

      {loading ? <div className="flex justify-center h-32 items-center"><div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" /></div> : (
        <>
          {upcoming.length > 0 && (
            <div>
              <h2 className="section-title flex items-center gap-2"><Clock className="w-4 h-4 text-primary-400" />Upcoming Interviews</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {upcoming.map(i => (
                  <div key={i.id} className="card border-primary-900 hover:border-primary-700 transition-all">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <p className="font-semibold text-white">
                          {user?.role === 'student' ? i.company?.name : i.student?.user?.name}
                        </p>
                        <p className="text-sm text-gray-400">
                          {i.application?.job?.title || 'Job Application'} • {i.round}
                        </p>
                        {user?.role !== 'student' && <p className="text-xs text-gray-500 mt-1">Student: {i.student?.user?.name}</p>}
                        {user?.role !== 'company' && user?.role !== 'admin' && <p className="text-xs text-gray-500 mt-1">Company: {i.company?.name}</p>}
                      </div>
                      <span className={`badge ${resultColors[i.result]}`}>{i.result}</span>
                    </div>
                    <div className="space-y-1 text-xs text-gray-500">
                      <p className="flex items-center gap-2"><Calendar className="w-3 h-3" />{new Date(i.scheduledAt).toLocaleString()}</p>
                      <p className="flex items-center gap-2">{i.mode === 'online' ? <Video className="w-3 h-3" /> : <MapPin className="w-3 h-3" />}{i.mode === 'online' ? 'Online' : i.venue}</p>
                      {i.meetingLink && <a href={i.meetingLink} target="_blank" rel="noreferrer" className="text-primary-400 hover:underline">🔗 Join Meeting</a>}
                    </div>
                    {(user?.role === 'admin' || user?.role === 'company') && (
                      <div className="flex gap-2 mt-3">
                        <button onClick={() => updateResult(i.id, 'passed')} className="btn-success text-xs py-1 flex-1">✓ Passed</button>
                        <button onClick={() => updateResult(i.id, 'failed')} className="btn-danger text-xs py-1 flex-1">✗ Failed</button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {past.length > 0 && (
            <div>
              <h2 className="section-title text-gray-500">Past Interviews</h2>
              <div className="table-wrapper">
                <table className="table">
                  <thead><tr><th>Student</th><th>Company</th><th>Job</th><th>Round</th><th>Date</th><th>Result</th></tr></thead>
                  <tbody>
                    {past.map(i => (
                      <tr key={i.id}>
                        <td className="font-medium text-white text-sm">{i.student?.user?.name}</td>
                        <td className="text-gray-400 text-sm">{i.company?.name}</td>
                        <td className="text-gray-400 text-sm">{i.application?.job?.title || 'Job'}</td>
                        <td className="text-gray-400 text-sm">{i.round}</td>
                        <td className="text-xs text-gray-500">{new Date(i.scheduledAt).toLocaleDateString()}</td>
                        <td><span className={`badge ${resultColors[i.result]}`}>{i.result}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {interviews.length === 0 && <div className="text-center py-16 text-gray-500">No interviews scheduled</div>}
        </>
      )}

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h2 className="text-lg font-bold text-white">Schedule Interview</h2><button onClick={() => setShowForm(false)} className="btn-ghost p-1">✕</button></div>
            <form onSubmit={submit}>
              <div className="modal-body space-y-3">
                {user?.role === 'company' && (
                  <div>
                    <label className="label">Select Job *</label>
                    <select className="select" value={selectedJob} onChange={e => { setSelectedJob(e.target.value); fetchJobApplicants(e.target.value); }} required>
                      <option value="">-- Choose Job --</option>
                      {jobs.map(j => <option key={j.id} value={j.id}>{j.title}</option>)}
                    </select>
                  </div>
                )}
                <div>
                  <label className="label">Student *</label>
                  <select className="select" value={form.studentId} onChange={e => {
                    const studentItem = students.find(s => String(s.id) === e.target.value);
                    setForm({ ...form, studentId: e.target.value, applicationId: studentItem?.applicationId || '' });
                  }} required>
                    <option value="">Select Student</option>
                    {students.map(s => <option key={s.id} value={s.id}>{s.user?.name} {s.rollNumber ? `(${s.rollNumber})` : ''}</option>)}
                  </select>
                </div>
                {user?.role === 'admin' && (
                  <div><label className="label">Company</label><select className="select" value={form.companyId} onChange={e => setForm({ ...form, companyId: e.target.value })} required><option value="">Select Company</option>{companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
                )}
                <div><label className="label">Date & Time</label><input type="datetime-local" className="input" value={form.scheduledAt} onChange={e => setForm({ ...form, scheduledAt: e.target.value })} required /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><label className="label">Mode</label><select className="select" value={form.mode} onChange={e => setForm({ ...form, mode: e.target.value })}><option value="online">Online</option><option value="offline">Offline</option><option value="phone">Phone</option></select></div>
                  <div><label className="label">Round</label><input className="input" placeholder="Round 1" value={form.round} onChange={e => setForm({ ...form, round: e.target.value })} /></div>
                </div>
                {form.mode === 'online' ? <div><label className="label">Meeting Link</label><input className="input" placeholder="https://meet.google.com/..." value={form.meetingLink} onChange={e => setForm({ ...form, meetingLink: e.target.value })} /></div> : <div><label className="label">Venue</label><input className="input" placeholder="Company HQ, Floor 3" value={form.venue} onChange={e => setForm({ ...form, venue: e.target.value })} /></div>}
                <div><label className="label">Notes</label><textarea className="textarea" rows={2} value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} /></div>
              </div>
              <div className="modal-footer"><button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button><button type="submit" className="btn-primary">Schedule</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
