const { Placement, Internship, Student, Company, User, Application, Job } = require('../models');
const { createObjectCsvWriter } = require('csv-writer');
const path = require('path');
const fs = require('fs');

exports.getReportStats = async (req, res) => {
  try {
    const placements = await Placement.findAll({ include: [{ model: Company, as: 'company', attributes: ['name', 'industry'] }, { model: Student, as: 'student', include: [{ model: User, as: 'user', attributes: ['name'] }] }] });
    const internships = await Internship.findAll({ include: [{ model: Company, as: 'company', attributes: ['name'] }, { model: Student, as: 'student', include: [{ model: User, as: 'user', attributes: ['name'] }] }] });
    const totalStudents = await Student.count();
    const placedCount = placements.length;
    const internshipCount = internships.length;
    const placementRate = totalStudents ? ((placedCount / totalStudents) * 100).toFixed(1) : 0;
    const salaries = placements.map(p => p.salary || 0);
    const avgSalary = salaries.length ? (salaries.reduce((a, b) => a + b, 0) / salaries.length).toFixed(2) : 0;
    const maxSalary = salaries.length ? Math.max(...salaries) : 0;
    const minSalary = salaries.length ? Math.min(...salaries.filter(s => s > 0)) : 0;

    // Monthly placement data
    const monthlyData = {};
    placements.forEach(p => {
      const month = new Date(p.createdAt).toLocaleString('default', { month: 'short', year: 'numeric' });
      monthlyData[month] = (monthlyData[month] || 0) + 1;
    });

    // By company
    const byCompany = {};
    placements.forEach(p => {
      const name = p.company?.name || 'Unknown';
      byCompany[name] = (byCompany[name] || 0) + 1;
    });

    // Industry breakdown
    const byIndustry = {};
    placements.forEach(p => {
      const ind = p.company?.industry || 'Other';
      byIndustry[ind] = (byIndustry[ind] || 0) + 1;
    });

    res.json({ success: true, stats: { totalStudents, placedCount, internshipCount, placementRate, avgSalary, maxSalary, minSalary, monthlyData, byCompany, byIndustry } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.downloadPlacementsCSV = async (req, res) => {
  try {
    const placements = await Placement.findAll({ include: [{ model: Company, as: 'company', attributes: ['name', 'industry'] }, { model: Student, as: 'student', include: [{ model: User, as: 'user', attributes: ['name', 'email'] }] }] });
    const records = placements.map(p => ({ StudentName: p.student?.user?.name || '', Email: p.student?.user?.email || '', Company: p.company?.name || '', Role: p.role || '', Salary_LPA: p.salary || '', OfferDate: p.offerDate ? new Date(p.offerDate).toLocaleDateString() : '', Status: p.status }));
    const csvPath = path.join(__dirname, '..', 'uploads', `placements_${Date.now()}.csv`);
    const csvWriter = createObjectCsvWriter({ path: csvPath, header: [{ id: 'StudentName', title: 'Student Name' }, { id: 'Email', title: 'Email' }, { id: 'Company', title: 'Company' }, { id: 'Role', title: 'Role' }, { id: 'Salary_LPA', title: 'Salary (LPA)' }, { id: 'OfferDate', title: 'Offer Date' }, { id: 'Status', title: 'Status' }] });
    await csvWriter.writeRecords(records);
    res.download(csvPath, 'placements_report.csv', () => fs.unlinkSync(csvPath));
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.downloadInternshipsCSV = async (req, res) => {
  try {
    const internships = await Internship.findAll({ include: [{ model: Company, as: 'company', attributes: ['name'] }, { model: Student, as: 'student', include: [{ model: User, as: 'user', attributes: ['name', 'email'] }] }] });
    const records = internships.map(i => ({ StudentName: i.student?.user?.name || '', Email: i.student?.user?.email || '', Company: i.company?.name || '', Role: i.role || '', Stipend: i.stipend || '', StartDate: i.startDate ? new Date(i.startDate).toLocaleDateString() : '', EndDate: i.endDate ? new Date(i.endDate).toLocaleDateString() : '', Status: i.status }));
    const csvPath = path.join(__dirname, '..', 'uploads', `internships_${Date.now()}.csv`);
    const csvWriter = createObjectCsvWriter({ path: csvPath, header: [{ id: 'StudentName', title: 'Student Name' }, { id: 'Email', title: 'Email' }, { id: 'Company', title: 'Company' }, { id: 'Role', title: 'Role' }, { id: 'Stipend', title: 'Stipend (₹)' }, { id: 'StartDate', title: 'Start Date' }, { id: 'EndDate', title: 'End Date' }, { id: 'Status', title: 'Status' }] });
    await csvWriter.writeRecords(records);
    res.download(csvPath, 'internships_report.csv', () => fs.unlinkSync(csvPath));
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
