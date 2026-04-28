const { User, Student, Company } = require('./models');

async function repairProfiles() {
  try {
    const users = await User.findAll();
    console.log(`Found ${users.length} users. Checking profiles...`);

    for (const user of users) {
      if (user.role === 'student') {
        const student = await Student.findOne({ where: { userId: user.id } });
        if (!student) {
          console.log(`Creating missing student profile for: ${user.name}`);
          await Student.create({
            userId: user.id,
            rollNumber: 'DEMO' + Math.floor(Math.random() * 1000),
            branch: 'CS',
            year: 3,
            cgpa: 8.0,
            skills: ['React', 'JavaScript']
          });
        }
      } else if (user.role === 'company') {
        const company = await Company.findOne({ where: { userId: user.id } });
        if (!company) {
          console.log(`Creating missing company profile for: ${user.name}`);
          await Company.create({
            userId: user.id,
            name: user.name,
            industry: 'Technology',
            website: 'www.example.com',
            location: 'Bangalore',
            contactEmail: user.email,
            isVerified: true
          });
        }
      }
    }
    console.log('✅ All profiles repaired successfully.');
    process.exit(0);
  } catch (err) {
    console.error('❌ Repair failed:', err);
    process.exit(1);
  }
}

repairProfiles();
