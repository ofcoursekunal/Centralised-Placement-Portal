const { Placement, Student, Company, User, Notification } = require('../models');

exports.getPlacements = async (req, res) => {
  try {
    const where = {};
    if (req.user.role === 'student') {
      const student = await Student.findOne({ where: { userId: req.user.id } });
      if (student) where.studentId = student.id;
    }
    const placements = await Placement.findAll({ where, include: [{ model: Student, as: 'student', include: [{ model: User, as: 'user', attributes: ['name', 'email'] }] }, { model: Company, as: 'company', attributes: ['name', 'logoUrl', 'industry'] }], order: [['createdAt', 'DESC']] });
    res.json({ success: true, placements });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.createPlacement = async (req, res) => {
  try {
    const placement = await Placement.create(req.body);
    await Student.update({ isPlaced: true }, { where: { id: req.body.studentId } });
    const student = await Student.findByPk(req.body.studentId);
    if (student) await Notification.create({ userId: student.userId, title: '🎉 Placed!', message: `Congratulations! You have been placed at a company with a package of ₹${req.body.salary} LPA.`, type: 'general' });
    res.status(201).json({ success: true, placement });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updatePlacement = async (req, res) => {
  try {
    const placement = await Placement.findByPk(req.params.id);
    if (!placement) return res.status(404).json({ success: false, message: 'Placement not found' });
    await placement.update(req.body);
    res.json({ success: true, placement });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.deletePlacement = async (req, res) => {
  try {
    const placement = await Placement.findByPk(req.params.id);
    if (!placement) return res.status(404).json({ success: false, message: 'Placement not found' });
    await placement.destroy();
    res.json({ success: true, message: 'Placement deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
