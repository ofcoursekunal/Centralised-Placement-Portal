const { Interview, Application, Student, Company, Job, User, Notification } = require('../models');

exports.getInterviews = async (req, res) => {
  try {
    const where = {};
    if (req.user.role === 'student') {
      const student = await Student.findOne({ where: { userId: req.user.id } });
      if (student) where.studentId = student.id;
    } else if (req.user.role === 'company') {
      const company = await Company.findOne({ where: { userId: req.user.id } });
      if (company) where.companyId = company.id;
    }
    const interviews = await Interview.findAll({ 
      where, 
      include: [
        { 
          model: Student, 
          as: 'student', 
          include: [{ model: User, as: 'user', attributes: ['name', 'email'] }] 
        }, 
        { 
          model: Company, 
          as: 'company', 
          attributes: ['name'] 
        }, 
        { 
          model: Application, 
          as: 'application', 
          include: [{ model: Job, as: 'job', attributes: ['title'] }] 
        }
      ], 
      order: [['scheduledAt', 'ASC']] 
    });
    console.log(`Found ${interviews.length} interviews for role ${req.user.role} with where ${JSON.stringify(where)}`);
    res.json({ success: true, interviews });
  } catch (err) {
    console.error('Interview Get Error:', err);
    res.status(500).json({ success: false, message: err.message, stack: err.stack });
  }
};

exports.scheduleInterview = async (req, res) => {
  try {
    const { Job } = require('../models');
    const interview = await Interview.create(req.body);
    const student = await Student.findByPk(req.body.studentId);
    if (student) {
      await Notification.create({ userId: student.userId, title: 'Interview Scheduled', message: `Your interview has been scheduled for ${new Date(req.body.scheduledAt).toLocaleString()}. Mode: ${req.body.mode}`, type: 'interview' });
    }
    res.status(201).json({ success: true, interview });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateInterview = async (req, res) => {
  try {
    const interview = await Interview.findByPk(req.params.id);
    if (!interview) return res.status(404).json({ success: false, message: 'Interview not found' });
    await interview.update(req.body);
    res.json({ success: true, interview });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.deleteInterview = async (req, res) => {
  try {
    const interview = await Interview.findByPk(req.params.id);
    if (!interview) return res.status(404).json({ success: false, message: 'Interview not found' });
    await interview.destroy();
    res.json({ success: true, message: 'Interview deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
