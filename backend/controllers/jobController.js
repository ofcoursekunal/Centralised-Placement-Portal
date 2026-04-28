const { Op } = require('sequelize');
const { Job, Company, Application, Student, User } = require('../models');

exports.getJobs = async (req, res) => {
  try {
    const { search, type, minCgpa, maxPackage, skills, status = 'open', location, domain } = req.query;
    const where = {};
    if (status) where.status = status;
    if (type) where.type = type;
    if (location) where.location = { [Op.like]: `%${location}%` };
    if (domain) where.domain = domain;
    if (minCgpa) where.minCgpa = { [Op.lte]: parseFloat(minCgpa) };
    if (search) where[Op.or] = [
      { title: { [Op.like]: `%${search}%` } }, 
      { description: { [Op.like]: `%${search}%` } },
      { domain: { [Op.like]: `%${search}%` } }
    ];
    const jobs = await Job.findAll({ where, include: [{ model: Company, as: 'company', attributes: ['id', 'name', 'logoUrl', 'industry', 'location'] }], order: [['createdAt', 'DESC']] });
    let result = jobs;
    if (skills) {
      const skillArr = skills.split(',').map(s => s.trim().toLowerCase());
      result = jobs.filter(j => {
        const jr = j.skillsRequired || [];
        return skillArr.some(s => jr.map(r => r.toLowerCase()).includes(s));
      });
    }
    res.json({ success: true, jobs: result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getJobById = async (req, res) => {
  try {
    const job = await Job.findByPk(req.params.id, { include: [{ model: Company, as: 'company' }, { model: Application, as: 'applications' }] });
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    res.json({ success: true, job });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.createJob = async (req, res) => {
  try {
    const company = await Company.findOne({ where: { userId: req.user.id } });
    if (!company && req.user.role !== 'admin') return res.status(403).json({ success: false, message: 'Company profile not found' });
    const companyId = req.user.role === 'admin' ? req.body.companyId : company.id;
    const job = await Job.create({ ...req.body, companyId });
    res.status(201).json({ success: true, job });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateJob = async (req, res) => {
  try {
    const job = await Job.findByPk(req.params.id);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    const company = await Company.findOne({ where: { userId: req.user.id } });
    if (req.user.role !== 'admin' && job.companyId !== company?.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    await job.update(req.body);
    res.json({ success: true, job });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.deleteJob = async (req, res) => {
  try {
    const job = await Job.findByPk(req.params.id);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    await job.destroy();
    res.json({ success: true, message: 'Job deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getCompanyJobs = async (req, res) => {
  try {
    const company = await Company.findOne({ where: { userId: req.user.id } });
    if (!company) return res.status(404).json({ success: false, message: 'Company not found' });
    const jobs = await Job.findAll({ where: { companyId: company.id }, include: [{ model: Application, as: 'applications' }], order: [['createdAt', 'DESC']] });
    res.json({ success: true, jobs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
