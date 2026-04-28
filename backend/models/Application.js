const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Application = sequelize.define('Application', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  studentId: { type: DataTypes.INTEGER, allowNull: false },
  jobId: { type: DataTypes.INTEGER, allowNull: false },
  status: { type: DataTypes.ENUM('applied', 'shortlisted', 'interviewed', 'selected', 'rejected'), defaultValue: 'applied' },
  appliedAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  coverLetter: { type: DataTypes.TEXT },
  notes: { type: DataTypes.TEXT },
}, { timestamps: true });

module.exports = Application;
