import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { User, Mail, Hash, Book, GraduationCap, Code, Save, Edit } from 'lucide-react';
import api from '../api/axios';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { user, profile, refreshProfile } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || '',
    branch: profile?.branch || '',
    year: profile?.year || '',
    cgpa: profile?.cgpa || '',
    skills: (profile?.skills || []).join(', '),
    phone: profile?.phone || '',
    about: profile?.about || '',
    linkedinUrl: profile?.linkedinUrl || '',
    githubUrl: profile?.githubUrl || '',
    // Company fields
    industry: profile?.industry || '',
    website: profile?.website || '',
    location: profile?.location || '',
    description: profile?.description || '',
  });
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      const data = { name: form.name };
      if (user?.role === 'student') {
        data.branch = form.branch; data.year = parseInt(form.year) || undefined; data.cgpa = parseFloat(form.cgpa) || undefined;
        data.skills = form.skills.split(',').map(s => s.trim()).filter(Boolean);
        data.phone = form.phone; data.about = form.about; data.linkedinUrl = form.linkedinUrl; data.githubUrl = form.githubUrl;
      } else if (user?.role === 'company') {
        data.industry = form.industry; data.website = form.website; data.location = form.location; data.description = form.description;
      }
      await api.put('/auth/profile', data);
      toast.success('Profile updated!'); setEditing(false); refreshProfile();
    } catch (e) { toast.error(e.message || 'Failed'); } finally { setSaving(false); }
  };

  const roleColors = { admin: 'from-purple-600 to-indigo-600', student: 'from-blue-600 to-cyan-600', company: 'from-emerald-600 to-teal-600' };

  return (
    <div className="max-w-2xl space-y-6 animate-slide-up">
      {/* Avatar Card */}
      <div className="card bg-gradient-to-br from-primary-900/50 to-gray-900 border-primary-800/50">
        <div className="flex items-center gap-5">
          <div className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${roleColors[user?.role]} flex items-center justify-center text-4xl font-bold text-white shadow-lg`}>
            {user?.name?.charAt(0)?.toUpperCase()}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">{user?.name}</h1>
            <p className="text-gray-400">{user?.email}</p>
            <div className="flex gap-2 mt-2">
              <span className="badge badge-purple capitalize">{user?.role}</span>
              {profile?.branch && <span className="badge badge-blue">{profile.branch}</span>}
              {profile?.cgpa && <span className="badge badge-green">CGPA: {profile.cgpa}</span>}
            </div>
          </div>
          <button onClick={() => setEditing(!editing)} className="ml-auto btn-secondary"><Edit className="w-4 h-4" />{editing ? 'Cancel' : 'Edit'}</button>
        </div>
      </div>

      {/* Profile Form */}
      <div className="card">
        <h3 className="section-title">Profile Information</h3>
        <div className="space-y-4">
          <div><label className="label">Full Name</label><input className="input" disabled={!editing} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></div>

          {user?.role === 'student' && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="label">Branch</label><input className="input" disabled={!editing} value={form.branch} onChange={e => setForm({ ...form, branch: e.target.value })} /></div>
                <div><label className="label">Year</label><input type="number" className="input" disabled={!editing} value={form.year} onChange={e => setForm({ ...form, year: e.target.value })} /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="label">CGPA</label><input type="number" step="0.1" className="input" disabled={!editing} value={form.cgpa} onChange={e => setForm({ ...form, cgpa: e.target.value })} /></div>
                <div><label className="label">Phone</label><input className="input" disabled={!editing} value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} /></div>
              </div>
              <div><label className="label">Skills (comma-separated)</label><input className="input" disabled={!editing} value={form.skills} onChange={e => setForm({ ...form, skills: e.target.value })} placeholder="React, Node.js, Python" /></div>
              <div><label className="label">About</label><textarea className="textarea" rows={3} disabled={!editing} value={form.about} onChange={e => setForm({ ...form, about: e.target.value })} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="label">LinkedIn URL</label><input className="input" disabled={!editing} value={form.linkedinUrl} onChange={e => setForm({ ...form, linkedinUrl: e.target.value })} /></div>
                <div><label className="label">GitHub URL</label><input className="input" disabled={!editing} value={form.githubUrl} onChange={e => setForm({ ...form, githubUrl: e.target.value })} /></div>
              </div>
            </>
          )}

          {user?.role === 'company' && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="label">Industry</label><input className="input" disabled={!editing} value={form.industry} onChange={e => setForm({ ...form, industry: e.target.value })} /></div>
                <div><label className="label">Location</label><input className="input" disabled={!editing} value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} /></div>
              </div>
              <div><label className="label">Website</label><input className="input" disabled={!editing} value={form.website} onChange={e => setForm({ ...form, website: e.target.value })} /></div>
              <div><label className="label">Description</label><textarea className="textarea" rows={3} disabled={!editing} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></div>
            </>
          )}

          {editing && <button onClick={save} disabled={saving} className="btn-primary w-full justify-center py-3"><Save className="w-4 h-4" />{saving ? 'Saving...' : 'Save Changes'}</button>}
        </div>
      </div>

      {/* Skills Display */}
      {user?.role === 'student' && profile?.skills?.length > 0 && (
        <div className="card">
          <h3 className="section-title flex items-center gap-2"><Code className="w-5 h-5 text-primary-400" />Skills</h3>
          <div className="flex flex-wrap gap-2">{profile.skills.map(s => <span key={s} className="badge-blue badge text-sm px-3 py-1">{s}</span>)}</div>
        </div>
      )}
    </div>
  );
}
