const { Student, Job, Company, Application } = require('../models');

exports.getRecommendations = async (req, res) => {
  try {
    const student = await Student.findOne({ where: { userId: req.user.id } });
    if (!student) return res.status(404).json({ success: false, message: 'Student profile not found' });
    const studentSkills = (student.skills || []).map(s => s.toLowerCase());
    const jobs = await Job.findAll({ where: { status: 'open' }, include: [{ model: Company, as: 'company', attributes: ['name', 'logoUrl', 'industry'] }] });
    const applications = await Application.findAll({ where: { studentId: student.id } });
    const appliedJobIds = applications.map(a => a.jobId);
    const scoredJobs = jobs
      .filter(j => !appliedJobIds.includes(j.id) && student.cgpa >= j.minCgpa)
      .map(j => {
        const jobSkills = (j.skillsRequired || []).map(s => s.toLowerCase());
        const matchCount = studentSkills.filter(s => jobSkills.includes(s)).length;
        const matchScore = jobSkills.length ? (matchCount / jobSkills.length) * 100 : 50;
        return { ...j.toJSON(), matchScore: Math.round(matchScore), matchedSkills: studentSkills.filter(s => jobSkills.includes(s)), missingSkills: jobSkills.filter(s => !studentSkills.includes(s)) };
      })
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, 10);
    res.json({ success: true, recommendations: scoredJobs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getSkillGap = async (req, res) => {
  try {
    const student = await Student.findOne({ where: { userId: req.user.id } });
    if (!student) return res.status(404).json({ success: false, message: 'Student profile not found' });
    const studentSkills = (student.skills || []).map(s => s.toLowerCase());
    const jobs = await Job.findAll({ where: { status: 'open' } });
    const allJobSkills = {};
    jobs.forEach(j => {
      (j.skillsRequired || []).forEach(s => {
        const sk = s.toLowerCase();
        allJobSkills[sk] = (allJobSkills[sk] || 0) + 1;
      });
    });
    const missingSkills = Object.entries(allJobSkills)
      .filter(([skill]) => !studentSkills.includes(skill))
      .sort((a, b) => b[1] - a[1])
      .slice(0, 15)
      .map(([skill, count]) => ({ skill, jobCount: count, priority: count > 5 ? 'high' : count > 2 ? 'medium' : 'low' }));
    const coveredSkills = studentSkills.filter(s => allJobSkills[s]);
    res.json({ success: true, studentSkills, missingSkills, coveredSkills, totalJobs: jobs.length });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
