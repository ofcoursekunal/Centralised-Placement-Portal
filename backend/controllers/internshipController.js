const { Internship, Student, Company, User, Notification } = require('../models');

exports.getInternships = async (req, res) => {
  try {
    const where = {};
    if (req.user.role === 'student') {
      const student = await Student.findOne({ where: { userId: req.user.id } });
      if (student) where.studentId = student.id;
    } else if (req.user.role === 'company') {
      const company = await Company.findOne({ where: { userId: req.user.id } });
      if (company) where.companyId = company.id;
    }
    const internships = await Internship.findAll({ where, include: [{ model: Student, as: 'student', include: [{ model: User, as: 'user', attributes: ['name', 'email'] }] }, { model: Company, as: 'company', attributes: ['name', 'logoUrl'] }], order: [['createdAt', 'DESC']] });
    res.json({ success: true, internships });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.createInternship = async (req, res) => {
  try {
    const internship = await Internship.create(req.body);
    await Student.update({ hasInternship: true }, { where: { id: req.body.studentId } });
    const student = await Student.findByPk(req.body.studentId);
    if (student) await Notification.create({ userId: student.userId, title: 'Internship Assigned', message: `You have been assigned an internship at ${req.body.companyName || 'a company'}.`, type: 'general' });
    res.status(201).json({ success: true, internship });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateInternship = async (req, res) => {
  try {
    const internship = await Internship.findByPk(req.params.id);
    if (!internship) return res.status(404).json({ success: false, message: 'Internship not found' });
    await internship.update(req.body);
    res.json({ success: true, internship });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.deleteInternship = async (req, res) => {
  try {
    const internship = await Internship.findByPk(req.params.id);
    if (!internship) return res.status(404).json({ success: false, message: 'Internship not found' });
    await internship.destroy();
    res.json({ success: true, message: 'Internship deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
