const { Interview, Student, Company, Application, User, Job } = require('./backend/models');
const sequelize = require('./backend/config/database');

async function test() {
  try {
    await sequelize.authenticate();
    console.log('DB Connected!');
    const interviews = await Interview.findAll({
      include: [
        { model: Student, as: 'student', include: [{ model: User, as: 'user' }] },
        { model: Company, as: 'company' },
        { model: Application, as: 'application' }
      ]
    });
    console.log('SUCCESS: found', interviews.length, 'interviews');
  } catch (err) {
    console.error('ERROR:', err.message);
  } finally {
    await sequelize.close();
  }
}

test();
