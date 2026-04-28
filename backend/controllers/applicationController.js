const { Application, Student, Job, Company, User, Notification, Interview, Document } = require('../models');

exports.apply = async (req, res) => {
  try {
    const student = await Student.findOne({ where: { userId: req.user.id } });
    if (!student) return res.status(404).json({ success: false, message: 'Student profile not found' });
    const job = await Job.findByPk(req.params.jobId);
    if (!job || job.status !== 'open') return res.status(404).json({ success: false, message: 'Job not found or closed' });
    const existing = await Application.findOne({ where: { studentId: student.id, jobId: job.id } });
    if (existing) return res.status(400).json({ success: false, message: 'Already applied to this job' });
    if (student.cgpa < job.minCgpa) return res.status(400).json({ success: false, message: `Minimum CGPA of ${job.minCgpa} required` });
    const app = await Application.create({ studentId: student.id, jobId: job.id, coverLetter: req.body.coverLetter });
    await Notification.create({ userId: req.user.id, title: 'Application Submitted', message: `Your application for ${job.title} was submitted successfully.`, type: 'application' });
    res.status(201).json({ success: true, application: app });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getMyApplications = async (req, res) => {
  try {
    const student = await Student.findOne({ where: { userId: req.user.id } });
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    const apps = await Application.findAll({ where: { studentId: student.id }, include: [{ model: Job, as: 'job', include: [{ model: Company, as: 'company', attributes: ['name', 'logoUrl', 'location'] }] }], order: [['createdAt', 'DESC']] });
    res.json({ success: true, applications: apps });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getJobApplications = async (req, res) => {
  try {
    const company = await Company.findOne({ where: { userId: req.user.id } });
    const job = await Job.findByPk(req.params.jobId);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    if (req.user.role !== 'admin' && job.companyId !== company?.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    const apps = await Application.findAll({ 
      where: { jobId: req.params.jobId }, 
      include: [
        { 
          model: Student, 
          as: 'student', 
          include: [
            { model: User, as: 'user', attributes: ['name', 'email'] },
            { model: Document, as: 'documents' }
          ] 
        }
      ] 
    });
    res.json({ success: true, applications: apps });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateApplicationStatus = async (req, res) => {
  try {
    const app = await Application.findByPk(req.params.id, { include: [{ model: Student, as: 'student' }, { model: Job, as: 'job' }] });
    if (!app) return res.status(404).json({ success: false, message: 'Application not found' });
    const { status, notes } = req.body;
    await app.update({ status, notes });
    const studentUser = await User.findByPk(app.student.userId);
    await Notification.create({ userId: studentUser.id, title: 'Application Status Updated', message: `Your application for ${app.job.title} is now: ${status.toUpperCase()}`, type: 'application' });
    res.json({ success: true, message: 'Status updated', application: app });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getAllApplications = async (req, res) => {
  try {
    const apps = await Application.findAll({ 
      include: [
        { 
          model: Student, 
          as: 'student', 
          include: [
            { model: User, as: 'user', attributes: ['name', 'email'] },
            { model: Document, as: 'documents' }
          ] 
        }, 
        { 
          model: Job, 
          as: 'job', 
          include: [{ model: Company, as: 'company', attributes: ['name'] }] 
        }
      ], 
      order: [['createdAt', 'DESC']] 
    });
    res.json({ success: true, applications: apps });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
