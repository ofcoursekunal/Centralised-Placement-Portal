import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { GraduationCap, UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student', branch: '', year: '', cgpa: '', rollNumber: '', companyName: '', industry: '', website: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) { toast.error('Please fill all required fields'); return; }
    setLoading(true);
    try {
      const user = await register(form);
      toast.success('Account created!');
      if (user.role === 'student') navigate('/student');
      else if (user.role === 'company') navigate('/company');
      else navigate('/admin');
    } catch (err) {
      toast.error(err.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary-900/30 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-900/20 rounded-full blur-3xl" />
      </div>
      <div className="relative w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-primary-600 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-primary-900/50">
            <GraduationCap className="w-9 h-9 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white">Create Account</h1>
          <p className="text-gray-400 mt-2">Join the Placement Portal</p>
        </div>
        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-3 gap-2">
              {['student', 'company', 'admin'].map(r => (
                <button key={r} type="button" onClick={() => setForm({ ...form, role: r })}
                  className={`py-2 rounded-xl text-sm font-medium capitalize transition-all ${form.role === r ? 'bg-primary-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}>
                  {r}
                </button>
              ))}
            </div>
            <div><label className="label">Full Name *</label><input className="input" placeholder="John Doe" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></div>
            <div><label className="label">Email *</label><input type="email" className="input" placeholder="you@example.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></div>
            <div><label className="label">Password *</label><input type="password" className="input" placeholder="Min 6 characters" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} /></div>
            {form.role === 'student' && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div><label className="label">Roll Number</label><input className="input" placeholder="CS2021001" value={form.rollNumber} onChange={e => setForm({ ...form, rollNumber: e.target.value })} /></div>
                  <div><label className="label">Branch</label><input className="input" placeholder="Computer Science" value={form.branch} onChange={e => setForm({ ...form, branch: e.target.value })} /></div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div><label className="label">Year</label><select className="select" value={form.year} onChange={e => setForm({ ...form, year: e.target.value })}><option value="">Select Year</option>{[1,2,3,4].map(y => <option key={y} value={y}>Year {y}</option>)}</select></div>
                  <div><label className="label">CGPA</label><input type="number" step="0.1" min="0" max="10" className="input" placeholder="8.5" value={form.cgpa} onChange={e => setForm({ ...form, cgpa: e.target.value })} /></div>
                </div>
              </>
            )}
            {form.role === 'company' && (
              <>
                <div><label className="label">Company Name</label><input className="input" placeholder="TechCorp Solutions" value={form.companyName} onChange={e => setForm({ ...form, companyName: e.target.value })} /></div>
                <div><label className="label">Industry</label><input className="input" placeholder="Information Technology" value={form.industry} onChange={e => setForm({ ...form, industry: e.target.value })} /></div>
                <div><label className="label">Company Website (Optional)</label><input type="text" className="input" placeholder="https://techcorp.com or techcorp.com" value={form.website} onChange={e => setForm({ ...form, website: e.target.value })} /></div>
              </>
            )}
            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3">
              {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <UserPlus className="w-4 h-4" />}
              {loading ? 'Creating...' : 'Create Account'}
            </button>
          </form>
          <p className="text-center text-sm text-gray-500 mt-4">
            Already have an account? <Link to="/login" className="text-primary-400 hover:text-primary-300 font-medium">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
