require('dotenv').config();
const bcrypt = require('bcryptjs');
const { sequelize, User, Student, Company, Job, Application, Internship, Placement, Interview, Notification } = require('../models');

const seed = async () => {
  try {
    await sequelize.sync({ force: true });
    console.log('✅ Database synced (forced)');

    // Admin
    const adminUser = await User.create({ name: 'Admin User', email: 'admin@college.edu', password: await bcrypt.hash('admin123', 10), role: 'admin' });

    // Companies
    const companyData = [
      { name: 'TechCorp Solutions', industry: 'Information Technology', website: 'https://techcorp.com', location: 'Bangalore', contactEmail: 'hr@techcorp.com', description: 'Leading technology solutions company' },
      { name: 'InnovateTech', industry: 'Software Development', website: 'https://innovatetech.com', location: 'Hyderabad', contactEmail: 'careers@innovatetech.com', description: 'Innovative software development firm' },
      { name: 'DataDriven Inc', industry: 'Data Analytics', website: 'https://datadriven.com', location: 'Pune', contactEmail: 'jobs@datadriven.com', description: 'Data analytics and AI company' },
      { name: 'CloudBase Systems', industry: 'Cloud Computing', website: 'https://cloudbase.io', location: 'Chennai', contactEmail: 'hr@cloudbase.io', description: 'Cloud infrastructure provider' },
      { name: 'FinTech Pro', industry: 'Financial Technology', website: 'https://fintechpro.com', location: 'Mumbai', contactEmail: 'talent@fintechpro.com', description: 'Fintech solutions company' },
    ];

    const companyUsers = [];
    const companies = [];
    for (let i = 0; i < companyData.length; i++) {
      const cu = await User.create({ name: companyData[i].name, email: companyData[i].contactEmail, password: await bcrypt.hash('company123', 10), role: 'company' });
      const comp = await Company.create({ ...companyData[i], userId: cu.id, isVerified: true });
      companyUsers.push(cu);
      companies.push(comp);
    }

    // Students
    const studentData = [
      { name: 'Rahul Sharma', email: 'rahul@student.edu', branch: 'Computer Science', year: 3, cgpa: 8.5, skills: ['JavaScript', 'React', 'Node.js', 'Python', 'SQL'], rollNumber: 'CS2021001', phone: '9876543210' },
      { name: 'Priya Patel', email: 'priya@student.edu', branch: 'Computer Science', year: 4, cgpa: 9.1, skills: ['Java', 'Spring Boot', 'MySQL', 'AWS', 'Docker'], rollNumber: 'CS2020002', phone: '9876543211' },
      { name: 'Amit Kumar', email: 'amit@student.edu', branch: 'Electronics', year: 3, cgpa: 7.8, skills: ['C++', 'Python', 'MATLAB', 'Embedded Systems'], rollNumber: 'EC2021003', phone: '9876543212' },
      { name: 'Sneha Reddy', email: 'sneha@student.edu', branch: 'Computer Science', year: 4, cgpa: 8.9, skills: ['Machine Learning', 'Python', 'TensorFlow', 'Data Analysis', 'SQL'], rollNumber: 'CS2020004', phone: '9876543213' },
      { name: 'Vikram Singh', email: 'vikram@student.edu', branch: 'Mechanical', year: 3, cgpa: 7.2, skills: ['AutoCAD', 'MATLAB', 'Python'], rollNumber: 'ME2021005', phone: '9876543214' },
      { name: 'Anjali Gupta', email: 'anjali@student.edu', branch: 'Computer Science', year: 3, cgpa: 8.3, skills: ['React', 'TypeScript', 'Node.js', 'MongoDB', 'GraphQL'], rollNumber: 'CS2021006', phone: '9876543215' },
      { name: 'Rohan Mehta', email: 'rohan@student.edu', branch: 'Information Technology', year: 4, cgpa: 8.7, skills: ['Angular', 'Java', 'Spring', 'PostgreSQL', 'Redis'], rollNumber: 'IT2020007', phone: '9876543216' },
      { name: 'Kavya Nair', email: 'kavya@student.edu', branch: 'Computer Science', year: 3, cgpa: 9.3, skills: ['Python', 'Django', 'REST API', 'AWS', 'Kubernetes'], rollNumber: 'CS2021008', phone: '9876543217' },
      { name: 'Arjun Verma', email: 'arjun@student.edu', branch: 'Electronics', year: 4, cgpa: 7.5, skills: ['VLSI', 'Verilog', 'C', 'Python'], rollNumber: 'EC2020009', phone: '9876543218' },
      { name: 'Pooja Joshi', email: 'pooja@student.edu', branch: 'Information Technology', year: 3, cgpa: 8.1, skills: ['Vue.js', 'PHP', 'Laravel', 'MySQL', 'CSS'], rollNumber: 'IT2021010', phone: '9876543219' },
    ];

    const studentUsers = [];
    const students = [];
    for (const sd of studentData) {
      const su = await User.create({ name: sd.name, email: sd.email, password: await bcrypt.hash('student123', 10), role: 'student' });
      const st = await Student.create({ userId: su.id, rollNumber: sd.rollNumber, branch: sd.branch, year: sd.year, cgpa: sd.cgpa, skills: sd.skills, phone: sd.phone, about: `${sd.name} is a passionate ${sd.branch} student at the college.` });
      studentUsers.push(su);
      students.push(st);
    }

    // Jobs
    const jobsData = [
      { companyId: companies[0].id, title: 'Software Developer', type: 'placement', package: 12, minCgpa: 7.0, skillsRequired: ['JavaScript', 'React', 'Node.js'], openings: 5, description: 'Full-stack developer role', eligibleBranches: ['Computer Science', 'Information Technology'], status: 'open', deadline: new Date('2026-06-30') },
      { companyId: companies[1].id, title: 'Frontend Intern', type: 'internship', stipend: 15000, minCgpa: 6.5, skillsRequired: ['React', 'TypeScript', 'CSS'], openings: 3, description: '6-month frontend internship', duration: '6 months', eligibleBranches: ['Computer Science', 'Information Technology'], status: 'open', deadline: new Date('2026-05-31') },
      { companyId: companies[2].id, title: 'Data Analyst', type: 'placement', package: 9, minCgpa: 7.5, skillsRequired: ['Python', 'SQL', 'Data Analysis', 'Machine Learning'], openings: 4, description: 'Data analyst position', eligibleBranches: ['Computer Science', 'Information Technology'], status: 'open', deadline: new Date('2026-07-15') },
      { companyId: companies[3].id, title: 'Cloud Engineer', type: 'placement', package: 14, minCgpa: 7.0, skillsRequired: ['AWS', 'Docker', 'Kubernetes', 'Python'], openings: 2, description: 'Cloud infrastructure engineer', eligibleBranches: ['Computer Science', 'Information Technology', 'Electronics'], status: 'open', deadline: new Date('2026-06-15') },
      { companyId: companies[4].id, title: 'Backend Developer', type: 'placement', package: 11, minCgpa: 7.5, skillsRequired: ['Java', 'Spring Boot', 'SQL', 'REST API'], openings: 6, description: 'Backend developer for fintech', eligibleBranches: ['Computer Science', 'Information Technology'], status: 'open', deadline: new Date('2026-07-30') },
      { companyId: companies[0].id, title: 'DevOps Intern', type: 'internship', stipend: 20000, minCgpa: 7.0, skillsRequired: ['Docker', 'AWS', 'Linux', 'Python'], openings: 2, description: '3-month DevOps internship', duration: '3 months', eligibleBranches: ['Computer Science', 'Information Technology'], status: 'open', deadline: new Date('2026-05-15') },
      { companyId: companies[1].id, title: 'Full Stack Developer', type: 'placement', package: 13, minCgpa: 7.5, skillsRequired: ['React', 'Node.js', 'MongoDB', 'GraphQL'], openings: 4, description: 'Full stack development role', eligibleBranches: ['Computer Science', 'Information Technology'], status: 'open', deadline: new Date('2026-08-01') },
      { companyId: companies[2].id, title: 'ML Engineer', type: 'placement', package: 16, minCgpa: 8.0, skillsRequired: ['Machine Learning', 'Python', 'TensorFlow', 'AWS'], openings: 3, description: 'Machine learning engineering role', eligibleBranches: ['Computer Science', 'Information Technology'], status: 'open', deadline: new Date('2026-07-01') },
      { companyId: companies[3].id, title: 'Python Developer', type: 'placement', package: 10, minCgpa: 7.0, skillsRequired: ['Python', 'Django', 'REST API', 'SQL'], openings: 5, description: 'Python backend developer', eligibleBranches: ['Computer Science', 'Information Technology'], status: 'open', deadline: new Date('2026-06-30') },
      { companyId: companies[4].id, title: 'Data Science Intern', type: 'internship', stipend: 18000, minCgpa: 7.5, skillsRequired: ['Python', 'Machine Learning', 'SQL', 'Data Analysis'], openings: 3, description: '4-month data science internship', duration: '4 months', eligibleBranches: ['Computer Science', 'Information Technology'], status: 'open', deadline: new Date('2026-05-20') },
    ];

    const jobs = [];
    for (const jd of jobsData) { jobs.push(await Job.create(jd)); }

    // Applications
    const appData = [
      { studentId: students[0].id, jobId: jobs[0].id, status: 'shortlisted' },
      { studentId: students[1].id, jobId: jobs[4].id, status: 'selected' },
      { studentId: students[3].id, jobId: jobs[7].id, status: 'applied' },
      { studentId: students[5].id, jobId: jobs[6].id, status: 'interviewed' },
      { studentId: students[6].id, jobId: jobs[4].id, status: 'applied' },
      { studentId: students[7].id, jobId: jobs[3].id, status: 'shortlisted' },
    ];
    const apps = [];
    for (const ad of appData) { apps.push(await Application.create(ad)); }

    // Placements
    await Placement.create({ studentId: students[1].id, companyId: companies[4].id, jobId: jobs[4].id, role: 'Backend Developer', salary: 11, offerDate: new Date('2026-02-15'), joiningDate: new Date('2026-07-01'), status: 'accepted' });
    await Placement.create({ studentId: students[3].id, companyId: companies[2].id, jobId: jobs[2].id, role: 'Data Analyst', salary: 9, offerDate: new Date('2026-02-20'), joiningDate: new Date('2026-07-15'), status: 'offered' });
    await Placement.create({ studentId: students[7].id, companyId: companies[3].id, jobId: jobs[3].id, role: 'Cloud Engineer', salary: 14, offerDate: new Date('2026-03-01'), joiningDate: new Date('2026-08-01'), status: 'accepted' });

    await Student.update({ isPlaced: true }, { where: { id: [students[1].id, students[3].id, students[7].id] } });

    // Internships
    await Internship.create({ studentId: students[0].id, companyId: companies[0].id, jobId: jobs[0].id, role: 'Software Developer Intern', startDate: new Date('2026-01-01'), endDate: new Date('2026-06-30'), stipend: 15000, status: 'ongoing', mentorName: 'Raj Malhotra' });
    await Internship.create({ studentId: students[2].id, companyId: companies[1].id, role: 'Frontend Intern', startDate: new Date('2025-12-01'), endDate: new Date('2026-05-31'), stipend: 12000, status: 'ongoing', mentorName: 'Anita Singh' });
    await Internship.create({ studentId: students[4].id, companyId: companies[2].id, role: 'Data Science Intern', startDate: new Date('2025-10-01'), endDate: new Date('2026-01-31'), stipend: 18000, status: 'completed', mentorName: 'Suresh Kumar' });

    await Student.update({ hasInternship: true }, { where: { id: [students[0].id, students[2].id, students[4].id] } });

    // Interviews
    await Interview.create({ applicationId: apps[0].id, studentId: students[0].id, companyId: companies[0].id, scheduledAt: new Date('2026-03-28T10:00:00'), mode: 'online', meetingLink: 'https://meet.google.com/abc-def', round: 'Technical Round 1', result: 'pending' });
    await Interview.create({ applicationId: apps[3].id, studentId: students[5].id, companyId: companies[1].id, scheduledAt: new Date('2026-03-25T14:00:00'), mode: 'offline', venue: 'InnovateTech HQ, Hyderabad', round: 'HR Round', result: 'pending' });

    // Notifications
    for (let i = 0; i < studentUsers.length; i++) {
      await Notification.create({ userId: studentUsers[i].id, title: 'Welcome!', message: 'Welcome to the Internship & Placement Portal. Complete your profile to get started.', type: 'general' });
    }

    console.log('✅ Seed data inserted successfully!');
    console.log('\n🔐 Login Credentials:');
    console.log('  Admin:   admin@college.edu     / admin123');
    console.log('  Student: rahul@student.edu     / student123');
    console.log('  Company: hr@techcorp.com       / company123');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding failed:', err);
    process.exit(1);
  }
};

seed();
