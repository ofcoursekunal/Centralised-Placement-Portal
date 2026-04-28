const { Document, Student, User } = require('../models');
const path = require('path');
const fs = require('fs');
const pdfParse = require('pdf-parse');

const COMMON_SKILLS = [
  'JavaScript', 'React', 'Node.js', 'Python', 'Java', 'C++', 'SQL', 
  'MongoDB', 'Docker', 'AWS', 'TypeScript', 'HTML', 'CSS', 'Git', 
  'Linux', 'Azure', 'C#', '.NET', 'Spring Boot', 'PHP', 'Ruby', 
  'Go', 'Kubernetes', 'Express', 'Machine Learning', 'Data Science', 'Angular', 'Vue'
];

exports.getDocuments = async (req, res) => {
  try {
    const where = {};
    if (req.user.role === 'student') {
      const student = await Student.findOne({ where: { userId: req.user.id } });
      if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
      where.studentId = student.id;
    }
    const documents = await Document.findAll({ where, include: [{ model: Student, as: 'student', include: [{ model: User, as: 'user', attributes: ['name', 'email'] }] }], order: [['createdAt', 'DESC']] });
    res.json({ success: true, documents });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.uploadDocument = async (req, res) => {
  try {
    const student = await Student.findOne({ where: { userId: req.user.id } });
    if (!student) return res.status(404).json({ success: false, message: 'Student profile not found' });
    const { type } = req.body;
    const fileUrl = req.file ? `/uploads/${req.file.filename}` : req.body.fileUrl;
    const doc = await Document.create({ studentId: student.id, type, fileName: req.file?.originalname || req.body.fileName, fileUrl });
    
    let extractedSkills = [];
    if (type === 'resume' && req.file && req.file.mimetype === 'application/pdf') {
      try {
        const dataBuffer = fs.readFileSync(req.file.path);
        const data = await pdfParse(dataBuffer);
        const text = data.text.replace(/\n/g, ' ');
        
        extractedSkills = COMMON_SKILLS.filter(skill => {
          // Use boundary matcher, case-insensitive, escaping '+' for C++
          const escapedSkill = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          const regex = new RegExp(`(?:\\b|\\s)${escapedSkill}(?:\\b|\\s)`, 'i');
          return regex.test(text);
        });
      } catch (err) {
        console.error('Error parsing PDF:', err);
      }
    }

    res.status(201).json({ success: true, document: doc, extractedSkills });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.reviewDocument = async (req, res) => {
  try {
    const doc = await Document.findByPk(req.params.id);
    if (!doc) return res.status(404).json({ success: false, message: 'Document not found' });
    const { status, remarks } = req.body;
    await doc.update({ status, remarks, reviewedBy: req.user.id, reviewedAt: new Date() });
    const student = await Student.findByPk(doc.studentId);
    if (student) {
      const { Notification } = require('../models');
      await Notification.create({ userId: student.userId, title: 'Document Review Update', message: `Your ${doc.type} document has been ${status}.${remarks ? ' Remarks: ' + remarks : ''}`, type: 'document' });
    }
    res.json({ success: true, document: doc });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.deleteDocument = async (req, res) => {
  try {
    const doc = await Document.findByPk(req.params.id);
    if (!doc) return res.status(404).json({ success: false, message: 'Document not found' });
    await doc.destroy();
    res.json({ success: true, message: 'Document deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
