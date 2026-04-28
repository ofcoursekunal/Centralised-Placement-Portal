import React, { useState, useEffect } from 'react';
import { Target, TrendingUp, AlertCircle, CheckCircle, ArrowRight } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../contexts/AuthContext';

const priorityColors = { high: 'badge-red text-xs px-3 py-1', medium: 'badge-yellow text-xs px-3 py-1', low: 'badge-blue text-xs px-3 py-1' };
const resMap = {
  'React': 'https://react.dev', 'JavaScript': 'https://developer.mozilla.org/en-US/docs/Web/JavaScript',
  'Python': 'https://python.org', 'Node.js': 'https://nodejs.org', 'SQL': 'https://www.w3schools.com/sql/',
  'Docker': 'https://docs.docker.com', 'AWS': 'https://aws.amazon.com/training/', 'Machine Learning': 'https://coursera.org',
  'TypeScript': 'https://typescriptlang.org', 'Java': 'https://docs.oracle.com/javase/',
};

export default function SkillGapPage() {
  const { profile } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { api.get('/recommendations/skill-gap').then(r => setData(r.data)).catch(() => {}).finally(() => setLoading(false)); }, []);

  if (loading) return <div className="flex justify-center h-64 items-center"><div className="w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" /></div>;

  const totalSkills = (data?.studentSkills?.length || 0) + (data?.missingSkills?.length || 0);
  const coverage = totalSkills > 0 ? Math.round((data.studentSkills.length / totalSkills) * 100) : 0;

  return (
    <div className="space-y-6 animate-slide-up">
      <div>
        <h1 className="page-title">Skill Gap Analyzer</h1>
        <p className="text-gray-400 -mt-4 mb-6">Identify missing skills and close the gap to your dream job</p>
      </div>

      {/* Coverage */}
      <div className="card bg-gradient-to-br from-primary-900 to-purple-900 border-primary-800">
        <div className="flex items-center gap-6">
          <div className="relative w-24 h-24 flex-shrink-0">
            <svg className="w-24 h-24 -rotate-90" viewBox="0 0 36 36">
              <circle cx="18" cy="18" r="16" fill="none" stroke="#1e3a8a" strokeWidth="3" />
              <circle cx="18" cy="18" r="16" fill="none" stroke="#3b82f6" strokeWidth="3" strokeDasharray={`${coverage} 100`} strokeLinecap="round" />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center"><span className="text-2xl font-bold text-white">{coverage}%</span></div>
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Skill Coverage</h2>
            <p className="text-primary-300 text-sm">You have {data?.studentSkills?.length || 0} skills matching {data?.totalJobs || 0} open jobs</p>
            <p className="text-gray-400 text-xs mt-1">{data?.missingSkills?.length || 0} skills recommended to improve employability</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* My Skills */}
        <div className="card">
          <h3 className="section-title flex items-center gap-2"><CheckCircle className="w-5 h-5 text-green-400" />Your Skills</h3>
          <div className="flex flex-wrap gap-2">
            {data?.studentSkills?.map(s => (
              <span key={s} className={`badge text-sm px-3 py-1 ${data.coveredSkills?.includes(s) ? 'badge-green' : 'badge-gray'}`}>
                {data.coveredSkills?.includes(s) && '✓ '}{s}
              </span>
            ))}
            {!data?.studentSkills?.length && <p className="text-gray-500 text-sm">Add skills to your profile to see coverage</p>}
          </div>
        </div>

        {/* Missing Skills */}
        <div className="card">
          <h3 className="section-title flex items-center gap-2"><AlertCircle className="w-5 h-5 text-red-400" />Skills to Learn</h3>
          <div className="space-y-2">
            {data?.missingSkills?.slice(0, 10).map(({ skill, jobCount, priority }) => (
              <div key={skill} className="flex items-center justify-between p-2.5 bg-gray-800/50 rounded-xl hover:bg-gray-800 transition-colors">
                <div className="flex items-center gap-3">
                  <span className={`badge ${priorityColors[priority]}`}>{priority}</span>
                  <span className="text-sm text-white">{skill}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-gray-500">{jobCount} jobs</span>
                  {resMap[skill] && (
                    <a href={resMap[skill]} target="_blank" rel="noreferrer" className="text-primary-400 hover:text-primary-300">
                      <ArrowRight className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>
            ))}
            {!data?.missingSkills?.length && <p className="text-gray-500 text-sm text-center py-4">Great! You match all required skills</p>}
          </div>
        </div>
      </div>

      <div className="card bg-gray-900/50 border-dashed border-gray-700">
        <h3 className="section-title flex items-center gap-2"><TrendingUp className="w-5 h-5 text-primary-400" />Recommended Learning Path</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {data?.missingSkills?.filter(s => s.priority === 'high').slice(0, 3).map(({ skill }) => (
            <div key={skill} className="p-3 bg-gray-800 rounded-xl">
              <p className="font-medium text-white text-sm mb-1">{skill}</p>
              {resMap[skill] ? <a href={resMap[skill]} target="_blank" rel="noreferrer" className="text-xs text-primary-400 hover:underline flex items-center gap-1">Learn Now <ArrowRight className="w-3 h-3" /></a> : <p className="text-xs text-gray-500">Search online resources</p>}
            </div>
          ))}
          {!data?.missingSkills?.filter(s => s.priority === 'high').length && <p className="text-gray-500 text-sm col-span-3">No high-priority gaps found!</p>}
        </div>
      </div>
    </div>
  );
}
