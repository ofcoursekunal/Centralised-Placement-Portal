const sequelize = require('../config/database');
const User = require('./User');
const Student = require('./Student');
const Company = require('./Company');
const Job = require('./Job');
const Application = require('./Application');
const Internship = require('./Internship');
const Placement = require('./Placement');
const Interview = require('./Interview');
const Document = require('./Document');
const Notification = require('./Notification');
const Message = require('./Message');

// Associations
User.hasMany(Message, { foreignKey: 'senderId', as: 'sentMessages', onDelete: 'CASCADE' });
Message.belongsTo(User, { foreignKey: 'senderId', as: 'sender' });

User.hasMany(Message, { foreignKey: 'receiverId', as: 'receivedMessages', onDelete: 'CASCADE' });
Message.belongsTo(User, { foreignKey: 'receiverId', as: 'receiver' });

User.hasOne(Student, { foreignKey: 'userId', as: 'student', onDelete: 'CASCADE' });
Student.belongsTo(User, { foreignKey: 'userId', as: 'user' });

User.hasOne(Company, { foreignKey: 'userId', as: 'company', onDelete: 'CASCADE' });
Company.belongsTo(User, { foreignKey: 'userId', as: 'user' });

Company.hasMany(Job, { foreignKey: 'companyId', as: 'jobs', onDelete: 'CASCADE' });
Job.belongsTo(Company, { foreignKey: 'companyId', as: 'company' });

Student.hasMany(Application, { foreignKey: 'studentId', as: 'applications', onDelete: 'CASCADE' });
Application.belongsTo(Student, { foreignKey: 'studentId', as: 'student' });

Job.hasMany(Application, { foreignKey: 'jobId', as: 'applications', onDelete: 'CASCADE' });
Application.belongsTo(Job, { foreignKey: 'jobId', as: 'job' });

Application.hasMany(Interview, { foreignKey: 'applicationId', as: 'interviews', onDelete: 'CASCADE' });
Interview.belongsTo(Application, { foreignKey: 'applicationId', as: 'application' });

Student.hasMany(Interview, { foreignKey: 'studentId', as: 'interviews', onDelete: 'CASCADE' });
Interview.belongsTo(Student, { foreignKey: 'studentId', as: 'student' });

Company.hasMany(Interview, { foreignKey: 'companyId', as: 'interviews', onDelete: 'CASCADE' });
Interview.belongsTo(Company, { foreignKey: 'companyId', as: 'company' });

Student.hasMany(Internship, { foreignKey: 'studentId', as: 'internships', onDelete: 'CASCADE' });
Internship.belongsTo(Student, { foreignKey: 'studentId', as: 'student' });
Company.hasMany(Internship, { foreignKey: 'companyId', as: 'internships', onDelete: 'CASCADE' });
Internship.belongsTo(Company, { foreignKey: 'companyId', as: 'company' });

Student.hasMany(Placement, { foreignKey: 'studentId', as: 'placements', onDelete: 'CASCADE' });
Placement.belongsTo(Student, { foreignKey: 'studentId', as: 'student' });
Company.hasMany(Placement, { foreignKey: 'companyId', as: 'placements', onDelete: 'CASCADE' });
Placement.belongsTo(Company, { foreignKey: 'companyId', as: 'company' });

Student.hasMany(Document, { foreignKey: 'studentId', as: 'documents', onDelete: 'CASCADE' });
Document.belongsTo(Student, { foreignKey: 'studentId', as: 'student' });

User.hasMany(Notification, { foreignKey: 'userId', as: 'notifications', onDelete: 'CASCADE' });
Notification.belongsTo(User, { foreignKey: 'userId', as: 'user' });

module.exports = { sequelize, User, Student, Company, Job, Application, Internship, Placement, Interview, Document, Notification, Message };
