const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Document = sequelize.define('Document', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  studentId: { type: DataTypes.INTEGER, allowNull: false },
  type: { type: DataTypes.ENUM('resume', 'marksheet', 'certificate', 'id_proof', 'offer_letter', 'other'), defaultValue: 'other' },
  fileName: { type: DataTypes.STRING },
  fileUrl: { type: DataTypes.STRING },
  status: { type: DataTypes.ENUM('pending', 'approved', 'rejected'), defaultValue: 'pending' },
  remarks: { type: DataTypes.TEXT },
  reviewedBy: { type: DataTypes.INTEGER },
  reviewedAt: { type: DataTypes.DATE },
}, { timestamps: true });

module.exports = Document;
