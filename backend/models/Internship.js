const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Internship = sequelize.define('Internship', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  studentId: { type: DataTypes.INTEGER, allowNull: false },
  companyId: { type: DataTypes.INTEGER, allowNull: false },
  jobId: { type: DataTypes.INTEGER },
  role: { type: DataTypes.STRING },
  startDate: { type: DataTypes.DATE },
  endDate: { type: DataTypes.DATE },
  stipend: { type: DataTypes.FLOAT },
  status: { type: DataTypes.ENUM('ongoing', 'completed', 'terminated'), defaultValue: 'ongoing' },
  certificateUrl: { type: DataTypes.STRING },
  feedback: { type: DataTypes.TEXT },
  mentorName: { type: DataTypes.STRING },
}, { timestamps: true });

module.exports = Internship;
