const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User, Student, Company } = require('../models');

const generateToken = (user) => jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });

exports.register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) return res.status(400).json({ success: false, message: 'Name, email and password required' });
    const exists = await User.findOne({ where: { email } });
    if (exists) return res.status(400).json({ success: false, message: 'Email already registered' });
    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashed, role: role || 'student' });
    if (user.role === 'student') {
      const { rollNumber, branch, year, cgpa, skills, phone } = req.body;
      await Student.create({ userId: user.id, rollNumber, branch, year, cgpa: cgpa || 0, skills: skills || [], phone });
    } else if (user.role === 'company') {
      const { companyName, industry, website, location, contactEmail } = req.body;
      await Company.create({ userId: user.id, name: companyName || name, industry, website, location, contactEmail: contactEmail || email });
    }
    const token = generateToken(user);
    res.status(201).json({ success: true, token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ success: false, message: 'Email and password required' });
    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(401).json({ success: false, message: 'Invalid credentials' });
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ success: false, message: 'Invalid credentials' });
    if (!user.isActive) return res.status(403).json({ success: false, message: 'Account deactivated' });
    const token = generateToken(user);
    res.json({ success: true, token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getMe = async (req, res) => {
  try {
    const user = req.user;
    let profile = null;
    if (user.role === 'student') profile = await Student.findOne({ where: { userId: user.id } });
    if (user.role === 'company') profile = await Company.findOne({ where: { userId: user.id } });
    res.json({ success: true, user: { id: user.id, name: user.name, email: user.email, role: user.role }, profile });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const user = req.user;
    const { name, ...profileData } = req.body;
    if (name) await user.update({ name });
    if (user.role === 'student') {
      const student = await Student.findOne({ where: { userId: user.id } });
      if (student) await student.update(profileData);
    } else if (user.role === 'company') {
      const company = await Company.findOne({ where: { userId: user.id } });
      if (company) await company.update(profileData);
    }
    res.json({ success: true, message: 'Profile updated successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
