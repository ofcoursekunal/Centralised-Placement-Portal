const { Op } = require('sequelize');
const { User, Student, Company, Job, Application, Placement, Internship, Notification, Document } = require('../models');

exports.getStats = async (req, res) => {
  try {
    const totalStudents = await Student.count();
    const totalCompanies = await Company.count();
    const totalPlacements = await Placement.count();
    const totalInternships = await Internship.count();
    const placedStudents = await Student.count({ where: { isPlaced: true } });
    const totalJobs = await Job.count({ where: { status: 'open' } });
    const totalApplications = await Application.count();
    res.json({ success: true, stats: { totalStudents, totalCompanies, totalPlacements, totalInternships, placedStudents, totalJobs, totalApplications } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getStudents = async (req, res) => {
  try {
    const { search, branch, minCgpa, maxCgpa, isPlaced, skills } = req.query;
    const where = {};
    if (branch) where.branch = branch;
    if (minCgpa) where.cgpa = { [Op.gte]: parseFloat(minCgpa) };
    if (maxCgpa) where.cgpa = { ...where.cgpa, [Op.lte]: parseFloat(maxCgpa) };
    if (isPlaced !== undefined) where.isPlaced = isPlaced === 'true';
    
    // Skill filtering (JSON array search)
    if (skills) {
      const skillArr = skills.split(',').map(s => s.trim().toLowerCase());
      // We'll filter in memory after fetching or use complex Op.and/Op.or
      // For simplicity and database compatibility with JSON strings:
    }

    const userWhere = {};
    if (search) userWhere.name = { [Op.like]: `%${search}%` };
    
    let students = await Student.findAll({ 
      where, 
      include: [
        { model: User, as: 'user', where: userWhere, attributes: ['id', 'name', 'email'] },
        { model: Document, as: 'documents' }
      ] 
    });

    if (skills) {
      const skillArr = skills.split(',').map(s => s.trim().toLowerCase());
      students = students.filter(s => {
        const studentSkills = s.skills || [];
        return skillArr.some(sk => studentSkills.map(i => i.toLowerCase()).includes(sk));
      });
    }

    res.json({ success: true, students });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getStudentById = async (req, res) => {
  try {
    const student = await Student.findByPk(req.params.id, { include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email'] }] });
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    res.json({ success: true, student });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateStudent = async (req, res) => {
  try {
    const student = await Student.findByPk(req.params.id);
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    await student.update(req.body);
    res.json({ success: true, message: 'Student updated', student });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.deleteStudent = async (req, res) => {
  try {
    const student = await Student.findByPk(req.params.id);
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    const userId = student.userId;
    await student.destroy();
    await User.destroy({ where: { id: userId } });
    res.json({ success: true, message: 'Student deleted permanently' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.addStudent = async (req, res) => {
  try {
    const { name, email, password, rollNumber, branch, year, cgpa, skills } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email and password required' });
    }
    
    const exists = await User.findOne({ where: { email } });
    if (exists) return res.status(400).json({ success: false, message: 'Email already exists' });
    
    const bcrypt = require('bcryptjs');
    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashed, role: 'student' });
    
    const student = await Student.create({ 
      userId: user.id, 
      rollNumber: rollNumber || null, 
      branch: branch || null, 
      year: parseInt(year) || null, 
      cgpa: parseFloat(cgpa) || 0, 
      skills: Array.isArray(skills) ? skills : []
    });
    
    res.status(201).json({ success: true, message: 'Student created completely', student });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getCompanies = async (req, res) => {
  try {
    const { search, industry, isVerified } = req.query;
    const where = {};
    if (industry) where.industry = industry;
    if (isVerified !== undefined) where.isVerified = isVerified === 'true';
    if (search) where.name = { [Op.like]: `%${search}%` };
    const companies = await Company.findAll({ where, include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email'] }] });
    res.json({ success: true, companies });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.verifyCompany = async (req, res) => {
  try {
    const company = await Company.findByPk(req.params.id);
    if (!company) return res.status(404).json({ success: false, message: 'Company not found' });
    await company.update({ isVerified: true });
    res.json({ success: true, message: 'Company verified' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateCompany = async (req, res) => {
  try {
    const company = await Company.findByPk(req.params.id);
    if (!company) return res.status(404).json({ success: false, message: 'Company not found' });
    await company.update(req.body);
    res.json({ success: true, message: 'Company updated', company });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.autoVerifyCompany = async (req, res) => {
  try {
    const company = await Company.findByPk(req.params.id);
    if (!company) return res.status(404).json({ success: false, message: 'Company not found' });
    if (!company.website) return res.status(400).json({ success: false, message: 'Company has no website to verify' });

    let url = company.website;
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      url = 'https://' + url;
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);
      
      const response = await fetch(url, { method: 'GET', signal: controller.signal });
      clearTimeout(timeoutId);

      if (response.ok || (response.status >= 200 && response.status < 400)) {
        await company.update({ isVerified: true, website: url });
        return res.json({ success: true, message: 'Website reachable! Company automatically verified.' });
      } else {
        return res.status(400).json({ success: false, message: `Website returned status ${response.status}. Verification failed.` });
      }
    } catch (e) {
      return res.status(400).json({ success: false, message: `Failed to reach website: ${e.message}` });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getPlacementStats = async (req, res) => {
  try {
    const placements = await Placement.findAll({ include: [{ model: Company, as: 'company', attributes: ['name'] }, { model: Student, as: 'student', include: [{ model: User, as: 'user', attributes: ['name'] }] }] });
    const byCompany = {};
    let totalSalary = 0;
    placements.forEach(p => {
      const company = p.company?.name || 'Unknown';
      byCompany[company] = (byCompany[company] || 0) + 1;
      totalSalary += p.salary || 0;
    });
    const avgSalary = placements.length ? (totalSalary / placements.length).toFixed(2) : 0;
    const highestSalary = placements.reduce((max, p) => p.salary > max ? p.salary : max, 0);
    res.json({ success: true, stats: { totalPlacements: placements.length, avgSalary, highestSalary, byCompany } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
