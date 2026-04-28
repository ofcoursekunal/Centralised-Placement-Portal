const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Student = sequelize.define('Student', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  userId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'Users', key: 'id' } },
  rollNumber: { type: DataTypes.STRING, unique: true },
  branch: { type: DataTypes.STRING },
  year: { type: DataTypes.INTEGER },
  cgpa: { type: DataTypes.FLOAT, defaultValue: 0 },
  skills: { type: DataTypes.TEXT, defaultValue: '[]', get() { const v = this.getDataValue('skills'); try { return JSON.parse(v); } catch { return []; } }, set(v) { this.setDataValue('skills', JSON.stringify(v)); } },
  resumeUrl: { type: DataTypes.STRING, defaultValue: null },
  phone: { type: DataTypes.STRING },
  address: { type: DataTypes.TEXT },
  linkedinUrl: { type: DataTypes.STRING },
  githubUrl: { type: DataTypes.STRING },
  about: { type: DataTypes.TEXT },
  isPlaced: { type: DataTypes.BOOLEAN, defaultValue: false },
  hasInternship: { type: DataTypes.BOOLEAN, defaultValue: false },
}, { timestamps: true });

module.exports = Student;
