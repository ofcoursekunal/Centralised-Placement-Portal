import React, { useState, useEffect } from 'react';
import { Search, Building2, CheckCircle, Globe, MapPin, Edit } from 'lucide-react';
import api from '../api/axios';
import toast from 'react-hot-toast';

export default function CompaniesPage() {
  const [companies, setCompanies] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [verifyingId, setVerifyingId] = useState(null);

  useEffect(() => { fetchCompanies(); }, [search]);
  const fetchCompanies = async () => {
    try { const res = await api.get('/admin/companies', { params: { search } }); setCompanies(res.data.companies || []); } catch {} finally { setLoading(false); }
  };
  const verifyCompany = async (id) => {
    try { await api.put(`/admin/companies/${id}/verify`); toast.success('Company verified!'); fetchCompanies(); } catch (e) { toast.error(e.message || 'Failed'); }
  };

  const updateCompany = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/admin/companies/${editing.id}`, { website: editing.website, location: editing.location });
      toast.success('Company updated!');
      setEditing(null);
      fetchCompanies();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to update company');
    }
  };

  const autoVerifyCompany = async (id) => {
    setVerifyingId(id);
    try {
      const res = await api.put(`/admin/companies/${id}/auto-verify`);
      toast.success(res.data.message || 'Company verified via Website!');
      fetchCompanies();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to auto-verify (check if website is online)');
    } finally {
      setVerifyingId(null);
    }
  };

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex items-center justify-between"><h1 className="page-title mb-0">Companies</h1><span className="badge-gray badge">{companies.length} total</span></div>
      <div className="relative w-full max-w-sm"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" /><input className="input pl-9" placeholder="Search companies..." value={search} onChange={e => setSearch(e.target.value)} /></div>
      {loading ? <div className="flex justify-center h-32 items-center"><div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" /></div> : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {companies.map(c => (
            <div key={c.id} className="card hover:border-gray-700 transition-all">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 bg-gray-800 rounded-xl flex items-center justify-center text-2xl font-bold text-primary-400">{c.name?.charAt(0)}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-white">{c.name}</h3>
                    {c.isVerified ? <span className="badge-green badge flex items-center gap-1"><CheckCircle className="w-3 h-3" />Verified</span> : <span className="badge-yellow badge">Pending</span>}
                  </div>
                  <p className="text-sm text-gray-400">{c.industry}</p>
                  <div className="flex gap-3 mt-2 text-xs text-gray-500">
                    {c.location && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{c.location}</span>}
                    {c.website && <a href={c.website} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-primary-400 hover:underline"><Globe className="w-3 h-3" />Website</a>}
                  </div>
                  <p className="text-xs text-gray-600 mt-1">{c.user?.email}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <button onClick={() => setEditing(c)} className="btn-ghost py-1 px-2 text-xs text-gray-400 hover:text-white mb-2"><Edit className="w-3 h-3" /></button>
                  {!c.isVerified && (
                    <>
                      <button onClick={() => autoVerifyCompany(c.id)} disabled={verifyingId === c.id} className="btn-primary text-[10px] py-1.5 px-2 w-full justify-center truncate">
                        {verifyingId === c.id ? <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Globe className="w-3 h-3"/>}
                        {verifyingId === c.id ? 'Checking...' : 'Auto-Verify'}
                      </button>
                      <button onClick={() => verifyCompany(c.id)} className="btn-success text-[10px] py-1.5 px-2 w-full justify-center truncate"><CheckCircle className="w-3 h-3" />Manual Verify</button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
          {companies.length === 0 && <div className="col-span-2 text-center py-16 text-gray-500">No companies found</div>}
        </div>
      )}

      {editing && (
        <div className="modal-overlay" onClick={() => setEditing(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h2 className="text-lg font-bold text-white">Edit Company Details</h2><button onClick={() => setEditing(null)} className="btn-ghost p-1">✕</button></div>
            <form onSubmit={updateCompany}>
              <div className="modal-body space-y-3">
                <div><label className="label">Company Website (Include http://)</label><input type="text" className="input" placeholder="https://techcorp.com" value={editing.website || ''} onChange={e => setEditing({ ...editing, website: e.target.value })} /></div>
                <div><label className="label">Company Location</label><input type="text" className="input" placeholder="City" value={editing.location || ''} onChange={e => setEditing({ ...editing, location: e.target.value })} /></div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setEditing(null)}>Cancel</button>
                <button type="submit" className="btn-primary">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
