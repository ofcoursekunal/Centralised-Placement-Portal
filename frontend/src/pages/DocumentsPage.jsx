import React, { useState, useEffect } from 'react';
import { FileText, Upload, CheckCircle, XCircle, Clock, Trash2 } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

const statusColors = { pending: 'badge-yellow', approved: 'badge-green', rejected: 'badge-red' };
const statusIcons = { pending: <Clock className="w-3 h-3" />, approved: <CheckCircle className="w-3 h-3" />, rejected: <XCircle className="w-3 h-3" /> };

export default function DocumentsPage() {
  const { user, profile, refreshProfile } = useAuth();
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ type: 'resume', fileName: '' });
  const [file, setFile] = useState(null);
  const [reviewing, setReviewing] = useState(null);
  const [reviewForm, setReviewForm] = useState({ status: 'approved', remarks: '' });
  const [extractedSkills, setExtractedSkills] = useState([]);

  useEffect(() => { fetchDocs(); }, []);
  const fetchDocs = async () => { try { const res = await api.get('/documents'); setDocs(res.data.documents || []); } catch {} finally { setLoading(false); } };

  const uploadDoc = async (e) => {
    e.preventDefault();
    if (!file) { toast.error('Please select a file'); return; }
    const formData = new FormData();
    formData.append('type', form.type);
    formData.append('fileName', form.fileName || file.name);
    formData.append('file', file);

    try { 
      const res = await api.post('/documents/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } }); 
      toast.success('Document uploaded!'); 
      setShowForm(false); 
      setFile(null);
      setForm({ type: 'resume', fileName: '' });
      fetchDocs(); 
      if (res.data.extractedSkills && res.data.extractedSkills.length > 0) {
        setExtractedSkills(res.data.extractedSkills);
      }
    } catch (e) { toast.error(e.response?.data?.message || e.message || 'Failed'); }
  };

  const reviewDoc = async (e) => {
    e.preventDefault();
    try { await api.put(`/documents/${reviewing.id}/review`, reviewForm); toast.success('Reviewed!'); setReviewing(null); fetchDocs(); } catch (e) { toast.error(e.message || 'Failed'); }
  };

  const addSkillsToProfile = async () => {
    try {
      const currentSkills = profile?.skills || [];
      const newSkills = extractedSkills.filter(s => !currentSkills.includes(s));
      if (newSkills.length === 0) {
        toast.success("No new skills to add. You already possess these skills in your profile!");
        setExtractedSkills([]);
        return;
      }
      const updatedSkills = [...currentSkills, ...newSkills];
      await api.put('/auth/profile', { skills: updatedSkills });
      toast.success(`Successfully added ${newSkills.length} skills to your profile!`);
      refreshProfile();
      setExtractedSkills([]);
    } catch (e) {
      toast.error('Failed to append skills to profile');
    }
  };

  const deleteDoc = async (id) => {
    if (!window.confirm('Delete this document?')) return;
    try { await api.delete(`/documents/${id}`); toast.success('Deleted!'); fetchDocs(); } catch (e) { toast.error('Failed'); }
  };

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex items-center justify-between">
        <h1 className="page-title mb-0">Documents</h1>
        {user?.role === 'student' && <button onClick={() => setShowForm(true)} className="btn-primary"><Upload className="w-4 h-4" />Upload Document</button>}
      </div>

      {loading ? <div className="flex justify-center h-32 items-center"><div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" /></div> : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {docs.map(d => (
            <div key={d.id} className="card hover:border-gray-700 transition-all">
              <div className="flex items-start gap-3 mb-3">
                <div className="w-10 h-10 bg-gray-800 rounded-xl flex items-center justify-center"><FileText className="w-5 h-5 text-primary-400" /></div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-white text-sm capitalize">{d.type.replace('_', ' ')}</p>
                  <p className="text-xs text-gray-500 truncate">{d.student?.user?.name}</p>
                </div>
                <span className={`badge ${statusColors[d.status]} flex items-center gap-1`}>{statusIcons[d.status]}{d.status}</span>
              </div>
              {d.fileName && <p className="text-xs text-gray-500 mb-2 truncate">📎 {d.fileName}</p>}
              {d.remarks && <p className="text-xs text-orange-400 mb-2">Remarks: {d.remarks}</p>}
              <p className="text-xs text-gray-600">{new Date(d.createdAt).toLocaleDateString()}</p>
              <div className="flex gap-2 mt-3">
                {d.fileUrl && <a href={d.fileUrl} target="_blank" rel="noreferrer" className="btn-secondary text-xs py-1 flex-1 text-center">View</a>}
                {user?.role === 'admin' && d.status === 'pending' && <button onClick={() => { setReviewing(d); setReviewForm({ status: 'approved', remarks: '' }); }} className="btn-primary text-xs py-1 flex-1">Review</button>}
                <button onClick={() => deleteDoc(d.id)} className="btn-ghost text-xs py-1 px-2 text-red-400"><Trash2 className="w-3 h-3" /></button>
              </div>
            </div>
          ))}
          {docs.length === 0 && <div className="col-span-3 text-center py-16 text-gray-500">No documents uploaded</div>}
        </div>
      )}

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h2 className="text-lg font-bold text-white">Upload Document</h2><button onClick={() => setShowForm(false)} className="btn-ghost p-1">✕</button></div>
            <form onSubmit={uploadDoc}>
              <div className="modal-body space-y-4">
                <div><label className="label">Document Type</label><select className="select" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}><option value="resume">Resume</option><option value="marksheet">Marksheet</option><option value="certificate">Certificate</option><option value="id_proof">ID Proof</option><option value="offer_letter">Offer Letter</option><option value="other">Other</option></select></div>
                <div><label className="label">Display Name (Optional)</label><input className="input" placeholder="e.g. My Resume" value={form.fileName} onChange={e => setForm({ ...form, fileName: e.target.value })} /></div>
                <div><label className="label">Select File *</label><input type="file" className="input text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-primary-900 file:text-primary-300 hover:file:bg-primary-800" accept=".pdf,.doc,.docx,.png,.jpg,.jpeg" onChange={e => setFile(e.target.files[0])} required /></div>
                <p className="text-xs text-gray-500">💡 Supported formats: PDF, DOCX, PNG, JPG (Max 5MB)</p>
              </div>
              <div className="modal-footer"><button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button><button type="submit" className="btn-primary">Submit</button></div>
            </form>
          </div>
        </div>
      )}

      {reviewing && (
        <div className="modal-overlay" onClick={() => setReviewing(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h2 className="text-lg font-bold text-white">Review Document</h2><button onClick={() => setReviewing(null)} className="btn-ghost p-1">✕</button></div>
            <form onSubmit={reviewDoc}>
              <div className="modal-body space-y-3">
                <p className="text-sm text-gray-400">Reviewing: <span className="text-white capitalize">{reviewing.type}</span> from {reviewing.student?.user?.name}</p>
                <div><label className="label">Decision</label><select className="select" value={reviewForm.status} onChange={e => setReviewForm({ ...reviewForm, status: e.target.value })}><option value="approved">Approve</option><option value="rejected">Reject</option></select></div>
                <div><label className="label">Remarks (optional)</label><textarea className="textarea" rows={2} value={reviewForm.remarks} onChange={e => setReviewForm({ ...reviewForm, remarks: e.target.value })} /></div>
              </div>
              <div className="modal-footer"><button type="button" className="btn-secondary" onClick={() => setReviewing(null)}>Cancel</button><button type="submit" className={reviewForm.status === 'approved' ? 'btn-success' : 'btn-danger'}>Submit Review</button></div>
            </form>
          </div>
        </div>
      )}

      {extractedSkills.length > 0 && (
        <div className="modal-overlay" onClick={() => setExtractedSkills([])}>
          <div className="modal max-w-sm" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-400" />
                Skills Detected
              </h2>
              <button onClick={() => setExtractedSkills([])} className="btn-ghost p-1">✕</button>
            </div>
            <div className="modal-body space-y-4">
              <p className="text-sm text-gray-400">We extracted the following skills from your resume:</p>
              <div className="flex flex-wrap gap-2">
                {extractedSkills.map(s => (
                  <span key={s} className="badge badge-purple">{s}</span>
                ))}
              </div>
              <p className="text-xs text-gray-500">Would you like to add these to your student profile?</p>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn-secondary" onClick={() => setExtractedSkills([])}>Not Now</button>
              <button type="button" className="btn-primary" onClick={addSkillsToProfile}>Add to Profile</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
