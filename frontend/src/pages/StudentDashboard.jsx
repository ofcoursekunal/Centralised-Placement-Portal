import React, { useState, useEffect } from 'react';
import { Briefcase, BookOpen, GraduationCap, Bell, Star, Target, ChevronRight, CheckCircle, Clock, XCircle, Award } from 'lucide-react';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer } from 'recharts';
import api from '../api/axios';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';

const statusBadge = (s) => {
  const m = { applied: 'badge-blue', shortlisted: 'badge-yellow', interviewed: 'badge-purple', selected: 'badge-green', rejected: 'badge-red' };
  return <span className={`badge ${m[s] || 'badge-gray'}`}>{s}</span>;
};

export default function StudentDashboard() {
  const { user, profile } = useAuth();
  const [apps, setApps] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [a, i, r] = await Promise.all([
          api.get('/applications/my'),
          api.get('/interviews'),
          api.get('/recommendations'),
        ]);
        setApps(a.data.applications || []);
        setInterviews(i.data.interviews || []);
        setRecommendations(r.data.recommendations?.slice(0, 4) || []);
      } catch {} finally { setLoading(false); }
    };
    fetchAll();
  }, []);

  if (loading) return <div className="flex justify-center items-center h-64"><div className="w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" /></div>;

  const appCounts = { total: apps.length, shortlisted: apps.filter(a => a.status === 'shortlisted').length, selected: apps.filter(a => a.status === 'selected').length, rejected: apps.filter(a => a.status === 'rejected').length };
  const upcoming = interviews.filter(i => i.result === 'pending' && new Date(i.scheduledAt) > new Date());

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Welcome Banner */}
      <div className="card bg-gradient-to-br from-primary-900 to-purple-900 border-primary-800">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Welcome, {user?.name}! 👋</h1>
            <div className="flex items-center gap-4 mt-2">
              <span className="text-primary-200 text-sm">{profile?.branch} • Year {profile?.year}</span>
              <span className="badge bg-primary-700 text-primary-200">CGPA: {profile?.cgpa}</span>
              {profile?.isPlaced && <span className="badge bg-green-800 text-green-300"><CheckCircle className="w-3 h-3 mr-1" />Placed</span>}
              {profile?.hasInternship && <span className="badge bg-blue-800 text-blue-300"><BookOpen className="w-3 h-3 mr-1" />Intern</span>}
            </div>
          </div>
          <Award className="w-16 h-16 text-primary-700" />
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Applied', value: appCounts.total, icon: Briefcase, color: 'bg-blue-600' },
          { label: 'Shortlisted', value: appCounts.shortlisted, icon: Star, color: 'bg-yellow-600' },
          { label: 'Selected', value: appCounts.selected, icon: CheckCircle, color: 'bg-green-600' },
          { label: 'Upcoming Interviews', value: upcoming.length, icon: Clock, color: 'bg-purple-600' },
        ].map(c => (
          <div key={c.label} className="stat-card">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${c.color}`}><c.icon className="w-5 h-5 text-white" /></div>
            <div><p className="text-xl font-bold text-white">{c.value}</p><p className="text-xs text-gray-400">{c.label}</p></div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* My Applications */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="section-title mb-0">My Applications</h3>
            <Link to="/jobs" className="text-xs text-primary-400 hover:text-primary-300 flex items-center gap-1">View All <ChevronRight className="w-3 h-3" /></Link>
          </div>
          <div className="space-y-3">
            {apps.slice(0, 5).length === 0 ? (
              <div className="text-center py-8 text-gray-500 text-sm">No applications yet. <Link to="/jobs" className="text-primary-400 hover:underline">Browse Jobs</Link></div>
            ) : apps.slice(0, 5).map(app => (
              <div key={app.id} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-xl hover:bg-gray-800 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-primary-900 rounded-lg flex items-center justify-center">
                    <Briefcase className="w-4 h-4 text-primary-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">{app.job?.title}</p>
                    <p className="text-xs text-gray-500">{app.job?.company?.name}</p>
                  </div>
                </div>
                {statusBadge(app.status)}
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming Interviews */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="section-title mb-0">Upcoming Interviews</h3>
            <Link to="/interviews" className="text-xs text-primary-400 hover:text-primary-300 flex items-center gap-1">View All <ChevronRight className="w-3 h-3" /></Link>
          </div>
          <div className="space-y-3">
            {upcoming.length === 0 ? (
              <div className="text-center py-8 text-gray-500 text-sm">No upcoming interviews</div>
            ) : upcoming.map(i => (
              <div key={i.id} className="p-3 bg-gray-800/50 rounded-xl hover:bg-gray-800 transition-colors">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-sm font-medium text-white">{i.company?.name}</p>
                  <span className="badge-blue badge">{i.mode}</span>
                </div>
                <p className="text-xs text-gray-400">{i.round} • {new Date(i.scheduledAt).toLocaleString()}</p>
                {i.venue && <p className="text-xs text-gray-500 mt-0.5">📍 {i.venue}</p>}
                {i.meetingLink && <a href={i.meetingLink} target="_blank" rel="noreferrer" className="text-xs text-primary-400 hover:underline mt-0.5 block">🔗 Join Meeting</a>}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Job Recommendations */}
      {recommendations.length > 0 && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="section-title mb-0">🎯 Recommended Jobs</h3>
            <Link to="/skill-gap" className="text-xs text-primary-400 hover:text-primary-300 flex items-center gap-1">Skill Gap <ChevronRight className="w-3 h-3" /></Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {recommendations.map(job => (
              <div key={job.id} className="p-4 bg-gray-800/50 rounded-xl border border-gray-700 hover:border-primary-700 transition-all">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-medium text-white text-sm">{job.title}</p>
                    <p className="text-xs text-gray-400">{job.company?.name}</p>
                  </div>
                  <div className="text-xs font-bold text-right">
                    <p className={`${job.matchScore >= 70 ? 'text-green-400' : job.matchScore >= 40 ? 'text-yellow-400' : 'text-red-400'}`}>{job.matchScore}% match</p>
                    <p className="text-gray-500">{job.type}</p>
                  </div>
                </div>
                <div className="flex gap-1 flex-wrap">
                  {job.matchedSkills?.slice(0, 3).map(s => <span key={s} className="badge-green badge">{s}</span>)}
                  {job.missingSkills?.slice(0, 2).map(s => <span key={s} className="badge-red badge">{s}</span>)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Skills */}
      {profile?.skills?.length > 0 && (
        <div className="card">
          <h3 className="section-title">My Skills</h3>
          <div className="flex flex-wrap gap-2">
            {profile.skills.map(s => <span key={s} className="badge-blue badge text-sm px-3 py-1">{s}</span>)}
          </div>
        </div>
      )}
    </div>
  );
}
