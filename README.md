# Internship & Placement Tracking System

A full-stack web application for college placement departments to manage student internships, placements, company data, and provide intelligent insights.

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite + Tailwind CSS + Recharts |
| Backend | Node.js + Express.js |
| Database | **SQLite** (via Sequelize ORM — no MySQL needed!) |
| Auth | JWT (jsonwebtoken + bcryptjs) |

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** (v18+) — Download from https://nodejs.org
- **npm** comes bundled with Node.js

### Step 1 — Run Setup (First Time Only)
Double-click `setup.bat` in the project root, OR:
```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install

# Seed dummy data
cd ../backend
node seeders/seed.js
```

### Step 2 — Start the App
Double-click `start.bat`, OR open two terminals:

**Terminal 1 — Backend:**
```bash
cd backend
npm start
# Server runs on http://localhost:5000
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
# App runs on http://localhost:5173
```

Open **http://localhost:5173** in your browser.

---

## 🔐 Demo Login Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@college.edu | admin123 |
| Student | rahul@student.edu | student123 |
| Company | hr@techcorp.com | company123 |

*More student logins: priya@student.edu, kavya@student.edu etc. — all use `student123`*

---

## 📁 Project Structure

```
internship project/
├── backend/
│   ├── config/         # Database config (SQLite)
│   ├── controllers/    # Business logic (10 controllers)
│   ├── middleware/     # Auth, roles, upload
│   ├── models/         # Sequelize models (10 tables)
│   ├── routes/         # REST API routes (10 route files)
│   ├── seeders/        # Dummy data seeder
│   ├── uploads/        # File uploads directory
│   ├── server.js       # Express entry point
│   └── .env            # Environment variables
│
├── frontend/
│   ├── src/
│   │   ├── api/        # Axios configuration
│   │   ├── contexts/   # Auth context (JWT)
│   │   ├── components/ # Layout, Sidebar, Notifications
│   │   └── pages/      # 15 pages (dashboards, management)
│   └── ...
│
├── setup.bat           # Windows setup script
└── start.bat           # Windows start script
```

---

## 🔮 Features

### Admin Module
- Dashboard with charts (placements, internships, companies)
- Student management (CGPA, branch, skills filter)
- Company verification
- Document review (approve/reject)
- Reports with CSV export

### Student Module
- Smart job recommendations (skill matching)
- Skill Gap Analyzer with learning resources
- Application tracking
- Interview schedule viewer
- Document upload

### Company Module
- Post jobs/internships with skill requirements
- View and manage applications
- Application status management
- Interview scheduling

### Advanced Modules
- 🎯 Smart Job Recommendations (CGPA + skill matching)
- 🔍 Skill Gap Analyzer (priority levels, learning links)
- 📅 Interview Scheduler (online/offline, reminders via notifications)
- 📄 Document Verification workflow
- 🔔 Real-time Notification System
- 📊 CSV Report Export (Placements + Internships)

---

## 🗄 Database Tables

| Table | Description |
|-------|-------------|
| users | All users with role (admin/student/company) |
| students | Student profile, CGPA, skills, branch |
| companies | Company profile, industry, verification |
| jobs | Job/internship postings |
| applications | Student job applications with status |
| internships | Internship assignments and tracking |
| placements | Final job placements with salary |
| interviews | Interview schedules and results |
| documents | Document uploads and verification |
| notifications | System notifications for all users |

Database file: `backend/database.sqlite` (auto-created on first run)

---

## 📡 API Endpoints

| Endpoint | Description |
|----------|-------------|
| POST /api/auth/login | Login |
| POST /api/auth/register | Register |
| GET /api/jobs | List all open jobs (with filter) |
| POST /api/applications/apply/:jobId | Apply to a job |
| GET /api/admin/stats | Dashboard statistics |
| GET /api/reports/stats | Placement analytics |
| GET /api/reports/placements/csv | Download CSV |
| GET /api/recommendations | Smart job matches |
| GET /api/recommendations/skill-gap | Skill gap analysis |

---

## 🐛 Troubleshooting

**Port already in use?**
- Backend port: Change `PORT=5000` in `backend/.env`
- Frontend port: Change in `frontend/vite.config.js`

**Database reset?**
```bash
cd backend
node seeders/seed.js
```
This will reset and re-seed the database.

**npm not recognized?**
- Install Node.js from https://nodejs.org and restart your terminal.
