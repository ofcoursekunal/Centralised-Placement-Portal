const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Job = sequelize.define('Job', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  companyId: { type: DataTypes.INTEGER, allowNull: false },
  title: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT },
  requirements: { type: DataTypes.TEXT },
  type: { type: DataTypes.ENUM('internship', 'placement', 'both'), defaultValue: 'placement' },
  package: { type: DataTypes.FLOAT },
  stipend: { type: DataTypes.FLOAT },
  duration: { type: DataTypes.STRING },
  location: { type: DataTypes.STRING },
  domain: { type: DataTypes.STRING, defaultValue: 'General' },
  minCgpa: { type: DataTypes.FLOAT, defaultValue: 0 },
  skillsRequired: { type: DataTypes.TEXT, defaultValue: '[]', get() { const v = this.getDataValue('skillsRequired'); try { return JSON.parse(v); } catch { return []; } }, set(v) { this.setDataValue('skillsRequired', JSON.stringify(v)); } },
  deadline: { type: DataTypes.DATE },
  openings: { type: DataTypes.INTEGER, defaultValue: 1 },
  status: { type: DataTypes.ENUM('open', 'closed', 'draft'), defaultValue: 'open' },
  eligibleBranches: { type: DataTypes.TEXT, defaultValue: '[]', get() { const v = this.getDataValue('eligibleBranches'); try { return JSON.parse(v); } catch { return []; } }, set(v) { this.setDataValue('eligibleBranches', JSON.stringify(v)); } },
}, { timestamps: true });

module.exports = Job;
