import React, { useState, useEffect } from 'react';
import { Search, Filter, Briefcase, MapPin, Clock, Star, Send, ChevronDown } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

export default function JobsPage() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [domainFilter, setDomainFilter] = useState('');
  const [skillsFilter, setSkillsFilter] = useState('');
  const [appliedJobs, setAppliedJobs] = useState({}); // { jobId: status }
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState(null);
  const [applying, setApplying] = useState(null);

  useEffect(() => { fetchJobs(); if (user?.role === 'student') fetchMyApps(); }, []);
  const fetchJobs = async () => {
    try {
      const params = {};
      if (search) params.search = search;
      if (typeFilter) params.type = typeFilter;
      if (locationFilter) params.location = locationFilter;
      if (domainFilter) params.domain = domainFilter;
      if (skillsFilter) params.skills = skillsFilter;
      const res = await api.get('/jobs', { params });
      setJobs(res.data.jobs || []);
    } catch {} finally { setLoading(false); }
  };
  const fetchMyApps = async () => {
    try { const res = await api.get('/applications/my'); const map = {}; res.data.applications.forEach(a => { map[a.jobId] = a.status; }); setAppliedJobs(map); } catch {}
  };
  const applyJob = async (jobId) => {
    setApplying(jobId);
    try { await api.post(`/applications/apply/${jobId}`); toast.success('Applied!'); setAppliedJobs(prev => ({ ...prev, [jobId]: 'applied' })); } catch (e) { toast.error(e.message || 'Failed'); } finally { setApplying(null); }
  };

  useEffect(() => { const timer = setTimeout(fetchJobs, 300); return () => clearTimeout(timer); }, [search, typeFilter, locationFilter, domainFilter, skillsFilter]);

  const typeColors = { placement: 'badge-purple', internship: 'badge-blue', both: 'badge-green' };

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex items-center justify-between">
        <h1 className="page-title mb-0">Job Opportunities</h1>
        <span className="badge-gray badge">{jobs.length} jobs</span>
      </div>

      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input className="input pl-9" placeholder="Search jobs, titles..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="select w-40" value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
          <option value="">All Types</option>
          <option value="placement">Placement</option>
          <option value="internship">Internship</option>
          <option value="both">Both</option>
        </select>
        <div className="relative w-40">
           <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
           <input className="input pl-9 text-sm" placeholder="Location..." value={locationFilter} onChange={e => setLocationFilter(e.target.value)} />
        </div>
        <select className="select w-40" value={domainFilter} onChange={e => setDomainFilter(e.target.value)}>
          <option value="">All Domains</option>
          {[...new Set(jobs.map(j => j.domain).filter(Boolean))].map(d => <option key={d} value={d}>{d}</option>)}
        </select>
        <div className="relative w-48">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input className="input pl-9 text-sm" placeholder="Skills (React, Node...)" value={skillsFilter} onChange={e => setSkillsFilter(e.target.value)} />
        </div>
      </div>

      {loading ? <div className="flex justify-center h-32 items-center"><div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" /></div> : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {jobs.map(job => {
            const isApplied = !!appliedJobs[job.id];
            return (
              <div key={job.id} className="card hover:border-gray-700 transition-all cursor-pointer group" onClick={() => setSelectedJob(selectedJob?.id === job.id ? null : job)}>
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-primary-900 rounded-xl flex items-center justify-center text-primary-400 font-bold text-lg flex-shrink-0">
                    {job.company?.name?.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-1">
                      <h3 className="font-semibold text-white text-sm">{job.title}</h3>
                      <span className={`badge ${typeColors[job.type] || 'badge-gray'} ml-2`}>{job.type}</span>
                    </div>
                    <p className="text-sm text-gray-400">{job.company?.name}</p>
                    <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                      <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{job.location || 'Remote'}</span>
                      {job.package && <span className="flex items-center gap-1"><Star className="w-3 h-3 text-yellow-500" />₹{job.package} LPA</span>}
                      {job.stipend && <span>₹{job.stipend.toLocaleString()}/mo</span>}
                      <span>CGPA ≥ {job.minCgpa}</span>
                    </div>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {(job.skillsRequired || []).slice(0, 3).map(s => <span key={s} className="badge-blue badge">{s}</span>)}
                      {(job.skillsRequired || []).length > 3 && <span className="badge-gray badge">+{job.skillsRequired.length - 3}</span>}
                    </div>
                    {selectedJob?.id === job.id && (
                      <div className="mt-3 pt-3 border-t border-gray-800">
                        <p className="text-xs text-gray-400">{job.description}</p>
                        <p className="text-xs text-gray-500 mt-1">Openings: {job.openings} • Deadline: {job.deadline ? new Date(job.deadline).toLocaleDateString() : 'N/A'}</p>
                      </div>
                    )}
                    {user?.role === 'student' && (
                      <button onClick={(e) => { e.stopPropagation(); if (!appliedJobs[job.id]) applyJob(job.id); }} disabled={applying === job.id}
                        className={`mt-3 btn text-xs py-1.5 ${appliedJobs[job.id] ? 'bg-gray-800 border-gray-700 cursor-default' : 'btn-primary'}`}>
                        {appliedJobs[job.id] ? (
                          <span className={`${appliedJobs[job.id] === 'rejected' ? 'text-red-400' : appliedJobs[job.id] === 'selected' ? 'text-green-400' : appliedJobs[job.id] === 'shortlisted' ? 'text-yellow-400' : 'text-blue-400'} font-semibold flex items-center gap-1`}>
                            ✓ {appliedJobs[job.id].toUpperCase()}
                          </span>
                        ) : applying === job.id ? 'Applying...' : <><Send className="w-3 h-3" />Apply</>}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
          {jobs.length === 0 && <div className="col-span-2 text-center py-16 text-gray-500">No jobs found</div>}
        </div>
      )}
    </div>
  );
}
