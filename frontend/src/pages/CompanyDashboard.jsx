import React, { useState, useEffect } from 'react';
import { Briefcase, Users, Plus, FileText, TrendingUp, ChevronRight } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import toast from 'react-hot-toast';

export default function CompanyDashboard() {
  const { user, profile } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showJobForm, setShowJobForm] = useState(false);
  const [jobForm, setJobForm] = useState({ title: '', description: '', type: 'placement', package: '', stipend: '', minCgpa: '7.0', skillsRequired: '', openings: 1, deadline: '', location: '', duration: '', domain: 'General' });
  const [showApplicants, setShowApplicants] = useState(null); // Selected Job Object
  const [applicants, setApplicants] = useState([]);
  const [fetchingApplicants, setFetchingApplicants] = useState(false);

  useEffect(() => { fetchJobs(); }, []);
  const fetchJobs = async () => {
    try { const res = await api.get('/jobs/my-jobs'); setJobs(res.data.jobs || []); } catch {} finally { setLoading(false); }
  };

  const fetchApplicants = async (jobId) => {
    setFetchingApplicants(true);
    try {
      const res = await api.get(`/applications/job/${jobId}`);
      setApplicants(res.data.applications || []);
    } catch {} finally { setFetchingApplicants(false); }
  };

  const updateStatus = async (appId, status) => {
    try {
      await api.put(`/applications/${appId}/status`, { status });
      toast.success('Status updated!');
      setApplicants(prev => prev.map(a => a.id === appId ? { ...a, status } : a));
      fetchJobs(); // refresh summary counts
    } catch (e) { toast.error(e.message || 'Failed'); }
  };

  const createJob = async (e) => {
    e.preventDefault();
    try {
      await api.post('/jobs', { ...jobForm, skillsRequired: jobForm.skillsRequired.split(',').map(s => s.trim()).filter(Boolean), package: parseFloat(jobForm.package) || 0, stipend: parseFloat(jobForm.stipend) || 0, minCgpa: parseFloat(jobForm.minCgpa) || 0, openings: parseInt(jobForm.openings) || 1 });
      toast.success('Job posted!'); setShowJobForm(false); fetchJobs();
    } catch (err) { toast.error(err.message || 'Failed'); }
  };

  const total = jobs.reduce((a, j) => a + (j.applications?.length || 0), 0);
  const shortlisted = jobs.reduce((a, j) => a + (j.applications?.filter(ap => ap.status === 'shortlisted').length || 0), 0);
  const appData = jobs.map(j => ({ name: j.title.slice(0, 12), apps: j.applications?.length || 0 }));

  if (loading) return <div className="flex justify-center h-64 items-center"><div className="w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="card bg-gradient-to-br from-emerald-900 to-teal-900 border-emerald-800">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Welcome, {user?.name}!</h1>
            <p className="text-emerald-300 text-sm mt-1">{profile?.industry || 'Company'} • {profile?.location || 'Location'}</p>
          </div>
          <button onClick={() => setShowJobForm(true)} className="btn bg-white text-emerald-700 hover:bg-emerald-50 shadow-lg">
            <Plus className="w-4 h-4" /> Post Job
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Jobs', value: jobs.length, icon: Briefcase, color: 'bg-emerald-600' },
          { label: 'Total Applicants', value: total, icon: Users, color: 'bg-blue-600' },
          { label: 'Shortlisted', value: shortlisted, icon: TrendingUp, color: 'bg-purple-600' },
          { label: 'Open Jobs', value: jobs.filter(j => j.status === 'open').length, icon: FileText, color: 'bg-amber-600' },
        ].map(c => (
          <div key={c.label} className="stat-card">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${c.color}`}><c.icon className="w-5 h-5 text-white" /></div>
            <div><p className="text-xl font-bold text-white">{c.value}</p><p className="text-xs text-gray-400">{c.label}</p></div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="section-title">Applications per Job</h3>
          {appData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={appData}><CartesianGrid strokeDasharray="3 3" stroke="#1f2937" /><XAxis dataKey="name" tick={{ fill: '#9ca3af', fontSize: 10 }} /><YAxis tick={{ fill: '#9ca3af', fontSize: 11 }} /><Tooltip contentStyle={{ background: '#111827', border: '1px solid #374151', borderRadius: 8, color: '#f9fafb' }} /><Bar dataKey="apps" fill="#10b981" radius={[6, 6, 0, 0]} /></BarChart>
            </ResponsiveContainer>
          ) : <div className="h-48 flex items-center justify-center text-gray-600 text-sm">Post jobs to see data</div>}
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-4"><h3 className="section-title mb-0">Posted Jobs</h3><Link to="/jobs" className="text-xs text-primary-400 flex items-center gap-1">Manage <ChevronRight className="w-3 h-3" /></Link></div>
          <div className="space-y-2">
            {jobs.slice(0, 5).map(j => (
              <div key={j.id} onClick={() => { setShowApplicants(j); fetchApplicants(j.id); }} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-xl hover:bg-gray-800 transition-colors cursor-pointer group">
                <div>
                  <p className="text-sm font-medium text-white">{j.title}</p>
                  <p className="text-xs text-gray-500">{j.applications?.length || 0} applicants</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`badge ${j.status === 'open' ? 'badge-green' : 'badge-gray'}`}>{j.status}</span>
                </div>
              </div>
            ))}
            {jobs.length === 0 && <div className="text-center py-8 text-gray-500 text-sm">No jobs posted yet</div>}
          </div>
        </div>
      </div>

      {/* Post Job Modal */}
      {showJobForm && (
        <div className="modal-overlay" onClick={() => setShowJobForm(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h2 className="text-lg font-bold text-white">Post New Job</h2><button onClick={() => setShowJobForm(false)} className="btn-ghost p-1 text-gray-400">✕</button></div>
            <form onSubmit={createJob}>
              <div className="modal-body space-y-3">
                <div><label className="label">Job Title *</label><input className="input" placeholder="Software Developer" value={jobForm.title} onChange={e => setJobForm({ ...jobForm, title: e.target.value })} required /></div>
                <div><label className="label">Description</label><textarea className="textarea" rows={3} value={jobForm.description} onChange={e => setJobForm({ ...jobForm, description: e.target.value })} /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><label className="label">Type</label><select className="select" value={jobForm.type} onChange={e => setJobForm({ ...jobForm, type: e.target.value })}><option value="placement">Placement</option><option value="internship">Internship</option><option value="both">Both</option></select></div>
                  <div><label className="label">Domain (e.g. IT, Sales)</label><input className="input" placeholder="IT" value={jobForm.domain} onChange={e => setJobForm({ ...jobForm, domain: e.target.value })} /></div>
                </div>
                <div><label className="label">Location</label><input className="input" placeholder="Bangalore" value={jobForm.location} onChange={e => setJobForm({ ...jobForm, location: e.target.value })} /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><label className="label">Package (LPA)</label><input type="number" className="input" placeholder="12" value={jobForm.package} onChange={e => setJobForm({ ...jobForm, package: e.target.value })} /></div>
                  <div><label className="label">Stipend (₹/month)</label><input type="number" className="input" placeholder="15000" value={jobForm.stipend} onChange={e => setJobForm({ ...jobForm, stipend: e.target.value })} /></div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div><label className="label">Min CGPA</label><input type="number" step="0.1" className="input" value={jobForm.minCgpa} onChange={e => setJobForm({ ...jobForm, minCgpa: e.target.value })} /></div>
                  <div><label className="label">Openings</label><input type="number" className="input" value={jobForm.openings} onChange={e => setJobForm({ ...jobForm, openings: e.target.value })} /></div>
                </div>
                <div><label className="label">Required Skills (comma-separated)</label><input className="input" placeholder="React, Node.js, SQL" value={jobForm.skillsRequired} onChange={e => setJobForm({ ...jobForm, skillsRequired: e.target.value })} /></div>
                <div><label className="label">Application Deadline</label><input type="date" className="input" value={jobForm.deadline} onChange={e => setJobForm({ ...jobForm, deadline: e.target.value })} /></div>
              </div>
              <div className="modal-footer"><button type="button" className="btn-secondary" onClick={() => setShowJobForm(false)}>Cancel</button><button type="submit" className="btn-primary">Post Job</button></div>
            </form>
          </div>
        </div>
      )}

      {/* Applicants Modal */}
      {showApplicants && (
        <div className="modal-overlay" onClick={() => setShowApplicants(null)}>
          <div className="modal max-w-4xl" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h2 className="text-lg font-bold text-white">Applicants for {showApplicants.title}</h2>
                <p className="text-xs text-gray-400 mt-0.5">{applicants.length} candidates applied</p>
              </div>
              <button onClick={() => setShowApplicants(null)} className="btn-ghost p-1 text-gray-400">✕</button>
            </div>
            <div className="modal-body p-0 max-h-[60vh] overflow-y-auto">
              {fetchingApplicants ? (
                <div className="flex justify-center py-12"><div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" /></div>
              ) : applicants.length === 0 ? (
                <div className="text-center py-12 text-gray-500">No applicants found for this position.</div>
              ) : (
                <div className="table-wrapper">
                  <table className="table">
                    <thead><tr><th>Student</th><th>CGPA</th><th>Resume</th><th>Other Docs</th><th>Applied At</th><th>Status</th><th>Action</th></tr></thead>
                    <tbody>
                      {applicants.map(a => (
                        <tr key={a.id}>
                          <td>
                            <div>
                              <p className="text-sm font-semibold text-white">{a.student?.user?.name}</p>
                              <p className="text-xs text-gray-500">{a.student?.user?.email}</p>
                            </div>
                          </td>
                          <td className="text-sm text-gray-300">{a.student?.cgpa || 'N/A'}</td>
                          <td>
                            {/* Resume: check resumeUrl field OR documents with type=resume */}
                            {(() => {
                              const resumeDoc = (a.student?.documents || []).find(d => d.type === 'resume');
                              const resumeUrl = a.student?.resumeUrl || resumeDoc?.fileUrl;
                              if (resumeUrl) {
                                const href = resumeUrl.startsWith('http') ? resumeUrl : `http://localhost:5000${resumeUrl.startsWith('/') ? '' : '/'}${resumeUrl}`;
                                return <a href={href} target="_blank" rel="noopener noreferrer" className="text-primary-400 hover:text-primary-300 flex items-center gap-1 text-xs"><FileText className="w-3 h-3" /> View Resume</a>;
                              }
                              return <span className="text-gray-600 text-xs italic">Not uploaded</span>;
                            })()}
                          </td>
                          <td>
                            <div className="flex flex-col gap-1">
                              {(a.student?.documents || []).filter(d => d.type !== 'resume').map(d => (
                                <a 
                                  key={d.id}
                                  href={d.fileUrl.startsWith('http') ? d.fileUrl : `http://localhost:5000${d.fileUrl.startsWith('/') ? '' : '/'}${d.fileUrl}`} 
                                  target="_blank" 
                                  rel="noopener noreferrer" 
                                  className="text-[10px] text-emerald-400 hover:underline flex items-center gap-1"
                                >
                                  <Plus className="w-2 h-2" /> {d.type.charAt(0).toUpperCase() + d.type.slice(1)}
                                </a>
                              ))}
                              {(a.student?.documents || []).filter(d => d.type !== 'resume').length === 0 && (
                                <span className="text-gray-600 text-[10px] italic">None</span>
                              )}
                            </div>
                          </td>
                          <td className="text-xs text-gray-500">{new Date(a.createdAt).toLocaleDateString()}</td>
                          <td>
                            <span className={`badge ${a.status === 'shortlisted' ? 'badge-yellow' : a.status === 'selected' ? 'badge-green' : a.status === 'rejected' ? 'badge-red' : 'badge-blue'}`}>{a.status}</span>
                          </td>
                          <td>
                            <select className="select text-xs py-1 pr-7 w-36 bg-gray-800 border-gray-700" value={a.status} onChange={e => updateStatus(a.id, e.target.value)}>
                              {['applied', 'shortlisted', 'interviewed', 'selected', 'rejected'].map(s => <option key={s} value={s} className="capitalize">{s}</option>)}
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
