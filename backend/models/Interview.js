const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Interview = sequelize.define('Interview', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  applicationId: { type: DataTypes.INTEGER, allowNull: false },
  studentId: { type: DataTypes.INTEGER, allowNull: false },
  companyId: { type: DataTypes.INTEGER, allowNull: false },
  scheduledAt: { type: DataTypes.DATE, allowNull: false },
  mode: { type: DataTypes.ENUM('online', 'offline', 'phone'), defaultValue: 'online' },
  venue: { type: DataTypes.STRING },
  meetingLink: { type: DataTypes.STRING },
  round: { type: DataTypes.STRING, defaultValue: 'Round 1' },
  notes: { type: DataTypes.TEXT },
  result: { type: DataTypes.ENUM('pending', 'passed', 'failed', 'no-show'), defaultValue: 'pending' },
  feedback: { type: DataTypes.TEXT },
}, { timestamps: true });

module.exports = Interview;
