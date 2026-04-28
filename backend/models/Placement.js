const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Placement = sequelize.define('Placement', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  studentId: { type: DataTypes.INTEGER, allowNull: false },
  companyId: { type: DataTypes.INTEGER, allowNull: false },
  jobId: { type: DataTypes.INTEGER },
  role: { type: DataTypes.STRING },
  salary: { type: DataTypes.FLOAT },
  offerDate: { type: DataTypes.DATE },
  joiningDate: { type: DataTypes.DATE },
  offerLetterUrl: { type: DataTypes.STRING },
  status: { type: DataTypes.ENUM('offered', 'accepted', 'joined', 'declined'), defaultValue: 'offered' },
  remarks: { type: DataTypes.TEXT },
}, { timestamps: true });

module.exports = Placement;
