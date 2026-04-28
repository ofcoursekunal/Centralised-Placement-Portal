const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Company = sequelize.define('Company', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  userId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'Users', key: 'id' } },
  name: { type: DataTypes.STRING, allowNull: false },
  industry: { type: DataTypes.STRING },
  website: { type: DataTypes.STRING },
  description: { type: DataTypes.TEXT },
  logoUrl: { type: DataTypes.STRING },
  location: { type: DataTypes.STRING },
  contactEmail: { type: DataTypes.STRING },
  contactPhone: { type: DataTypes.STRING },
  isVerified: { type: DataTypes.BOOLEAN, defaultValue: false },
}, { timestamps: true });

module.exports = Company;
