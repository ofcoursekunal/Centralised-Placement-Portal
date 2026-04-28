import React, { useState, useEffect } from 'react';
import { Search, Filter, User, Mail, GraduationCap, Edit, Trash2, CheckCircle } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

export default function StudentsPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [branch, setBranch] = useState('');
  const [skills, setSkills] = useState('');
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [addForm, setAddForm] = useState({ name: '', email: '', password: '', branch: '', rollNumber: '', cgpa: '', year: '', skills: '' });
  const [adding, setAdding] = useState(false);

  useEffect(() => { fetchStudents(); }, [search, branch, skills]);

  const fetchStudents = async () => {
    try {
      const params = {};
      if (search) params.search = search;
      if (branch) params.branch = branch;
      if (skills) params.skills = skills;
      const res = await api.get('/students', { params });
      setStudents(res.data.students || []);
    } catch {} finally { setLoading(false); }
  };

  const deleteStudent = async (id) => {
    if (!window.confirm('Are you sure you want to completely delete this student?')) return;
    try { await api.delete(`/admin/students/${id}`); toast.success('Student deleted permanently'); fetchStudents(); } catch (e) { toast.error(e.message || 'Failed'); }
  };

  const updateStudent = async (id, data) => {
    try { await api.put(`/admin/students/${id}`, data); toast.success('Updated!'); setEditing(null); fetchStudents(); } catch (e) { toast.error(e.message || 'Failed'); }
  };

  const createStudent = async (e) => {
    e.preventDefault();
    if (!addForm.name || !addForm.email || !addForm.password) { toast.error('Name, email, and password required'); return; }
    setAdding(true);
    try {
      const data = { ...addForm, skills: addForm.skills.split(',').map(s => s.trim()).filter(Boolean) };
      await api.post('/admin/students', data);
      toast.success('Student added completely!');
      setShowAddForm(false);
      setAddForm({ name: '', email: '', password: '', branch: '', rollNumber: '', cgpa: '', year: '', skills: '' });
      fetchStudents();
    } catch (e) {
      toast.error(e.response?.data?.message || e.message || 'Failed to add student');
    } finally {
      setAdding(false);
    }
  };

  const branches = [...new Set(students.map(s => s.branch).filter(Boolean))];

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex items-center justify-between">
        <h1 className="page-title mb-0">{isAdmin ? 'Manage Students' : 'Discover Talent'}</h1>
        <div className="flex items-center gap-3">
          <span className="badge-gray badge">{students.length} students found</span>
          {isAdmin && <button onClick={() => setShowAddForm(true)} className="btn-primary"><User className="w-4 h-4" /> Add Student</button>}
        </div>
      </div>

      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" /><input className="input pl-9" placeholder="Search by name..." value={search} onChange={e => setSearch(e.target.value)} /></div>
        <select className="select w-48" value={branch} onChange={e => setBranch(e.target.value)}>
          <option value="">All Branches</option>
          {branches.map(b => <option key={b} value={b}>{b}</option>)}
        </select>
        <div className="relative w-64">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input className="input pl-9 text-sm" placeholder="Filter by Skills (React, Python...)" value={skills} onChange={e => setSkills(e.target.value)} />
        </div>
      </div>

      {loading ? <div className="flex justify-center h-32 items-center"><div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" /></div> : (
        <div className="table-wrapper">
          <table className="table">
            <thead><tr><th>Student</th><th>Roll No</th><th>Branch</th><th>CGPA</th><th>Documents</th><th>Status</th><th>Skills</th><th>Actions</th></tr></thead>
            <tbody>
              {students.map(s => (
                <tr key={s.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-blue-900 rounded-full flex items-center justify-center text-blue-300 font-semibold text-sm">{s.user?.name?.charAt(0)}</div>
                      <div><p className="font-medium text-white text-sm">{s.user?.name}</p><p className="text-xs text-gray-500">{s.user?.email}</p></div>
                    </div>
                  </td>
                  <td className="text-gray-400 text-sm">{s.rollNumber || '-'}</td>
                  <td className="text-gray-400 text-sm">{s.branch || '-'}</td>
                    <td>
                      <span className={`font-semibold text-sm ${s.cgpa >= 8.5 ? 'text-green-400' : s.cgpa >= 7 ? 'text-yellow-400' : 'text-red-400'}`}>{s.cgpa}</span>
                    </td>
                     <td>
                       <div className="flex flex-col gap-1">
                         {/* Show resume from resumeUrl OR from documents with type=resume */}
                         {(() => {
                           const resumeDoc = (s.documents || []).find(d => d.type === 'resume');
                           const resumeUrl = s.resumeUrl || resumeDoc?.fileUrl;
                           if (resumeUrl) {
                             const href = resumeUrl.startsWith('http') ? resumeUrl : `http://localhost:5000${resumeUrl.startsWith('/') ? '' : '/'}${resumeUrl}`;
                             return <a key="resume" href={href} target="_blank" rel="noopener noreferrer" className="text-[10px] text-primary-400 hover:underline flex items-center gap-1"><CheckCircle className="w-2 h-2" /> Resume</a>;
                           }
                           return null;
                         })()}
                         {(s.documents || []).filter(d => d.type !== 'resume').map(d => (
                           <a key={d.id} href={d.fileUrl.startsWith('http') ? d.fileUrl : `http://localhost:5000${d.fileUrl.startsWith('/') ? '' : '/'}${d.fileUrl}`} target="_blank" rel="noopener noreferrer" className="text-[10px] text-emerald-400 hover:underline flex items-center gap-1">
                              <CheckCircle className="w-2 h-2" /> {d.type.charAt(0).toUpperCase() + d.type.slice(1)}
                           </a>
                         ))}
                         {!s.resumeUrl && (s.documents || []).length === 0 && <span className="text-gray-600 text-[10px] italic">None</span>}
                       </div>
                     </td>
                  <td>
                    <div className="flex gap-1 flex-col">
                      {s.isPlaced && <span className="badge-green badge">Placed</span>}
                      {s.hasInternship && <span className="badge-blue badge">Intern</span>}
                      {!s.isPlaced && !s.hasInternship && <span className="badge-gray badge">Active</span>}
                    </div>
                  </td>
                  <td><div className="flex flex-wrap gap-1 max-w-xs">{(s.skills || []).slice(0, 2).map(sk => <span key={sk} className="badge-blue badge">{sk}</span>)}{(s.skills||[]).length > 2 && <span className="badge-gray badge">+{s.skills.length-2}</span>}</div></td>
                  <td>
                    {isAdmin ? (
                      <div className="flex gap-2">
                        <button onClick={() => setEditing(s)} className="btn-ghost py-1 px-2 text-xs"><Edit className="w-3 h-3" /></button>
                        <button onClick={() => deleteStudent(s.id)} className="btn-ghost py-1 px-2 text-xs text-red-400 hover:text-red-300"><Trash2 className="w-3 h-3" /></button>
                      </div>
                    ) : (
                      <span className="text-xs text-gray-500 italic">View Only</span>
                    )}
                  </td>
                </tr>
              ))}
              {students.length === 0 && <tr><td colSpan={7} className="text-center py-12 text-gray-500">No students found</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {editing && (
        <div className="modal-overlay" onClick={() => setEditing(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h2 className="text-lg font-bold text-white">Edit Student</h2><button onClick={() => setEditing(null)} className="btn-ghost p-1">✕</button></div>
            <div className="modal-body space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div><label className="label">CGPA</label><input type="number" step="0.1" className="input" defaultValue={editing.cgpa} id="edit-cgpa" /></div>
                <div><label className="label">Year</label><input type="number" className="input" defaultValue={editing.year} id="edit-year" /></div>
              </div>
              <div><label className="label">Branch</label><input className="input" defaultValue={editing.branch} id="edit-branch" /></div>
              <div><label className="label">Skills (comma-sep)</label><input className="input" defaultValue={(editing.skills || []).join(', ')} id="edit-skills" /></div>
              <div className="flex items-center gap-3"><label className="flex items-center gap-2 cursor-pointer text-sm text-gray-300"><input type="checkbox" defaultChecked={editing.isPlaced} id="edit-placed" /><span>Is Placed</span></label></div>
            </div>
            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setEditing(null)}>Cancel</button>
              <button className="btn-primary" onClick={() => updateStudent(editing.id, { cgpa: parseFloat(document.getElementById('edit-cgpa').value), year: parseInt(document.getElementById('edit-year').value), branch: document.getElementById('edit-branch').value, skills: document.getElementById('edit-skills').value.split(',').map(s => s.trim()).filter(Boolean), isPlaced: document.getElementById('edit-placed').checked })}>Save</button>
            </div>
          </div>
        </div>
      )}

      {showAddForm && (
        <div className="modal-overlay" onClick={() => setShowAddForm(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h2 className="text-lg font-bold text-white">Add New Student</h2><button onClick={() => setShowAddForm(false)} className="btn-ghost p-1">✕</button></div>
            <form onSubmit={createStudent}>
              <div className="modal-body space-y-3">
                <div><label className="label">Full Name *</label><input className="input" required value={addForm.name} onChange={e => setAddForm({ ...addForm, name: e.target.value })} /></div>
                <div><label className="label">Email *</label><input type="email" required className="input" value={addForm.email} onChange={e => setAddForm({ ...addForm, email: e.target.value })} /></div>
                <div><label className="label">Password *</label><input type="password" required className="input" value={addForm.password} onChange={e => setAddForm({ ...addForm, password: e.target.value })} /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><label className="label">Roll Number</label><input className="input" value={addForm.rollNumber} onChange={e => setAddForm({ ...addForm, rollNumber: e.target.value })} /></div>
                  <div><label className="label">Branch</label><input className="input" value={addForm.branch} onChange={e => setAddForm({ ...addForm, branch: e.target.value })} /></div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div><label className="label">Year</label><input type="number" className="input" value={addForm.year} onChange={e => setAddForm({ ...addForm, year: e.target.value })} /></div>
                  <div><label className="label">CGPA</label><input type="number" step="0.1" max="10" className="input" value={addForm.cgpa} onChange={e => setAddForm({ ...addForm, cgpa: e.target.value })} /></div>
                </div>
                <div><label className="label">Skills (comma-separated)</label><input className="input" placeholder="React, Node.js" value={addForm.skills} onChange={e => setAddForm({ ...addForm, skills: e.target.value })} /></div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setShowAddForm(false)}>Cancel</button>
                <button type="submit" disabled={adding} className="btn-primary">{adding ? 'Adding...' : 'Add Student'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
