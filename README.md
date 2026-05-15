# 🎓 EduLMS – Faculty & Student Learning Management System

EduLMS is a production-grade, full-stack Learning Management System (LMS) designed for academic institutions. It features a robust MERN stack architecture with real-time communication, comprehensive course management, and multi-platform support (Web, Desktop, and Mobile).

---

## 📑 Documentation Index

To ensure a smooth setup and development experience, please refer to the following guides:

- 🛠️ **[Local Setup Requirements](./docs/LOCAL_SETUP.md)** — Prerequisites and OS-specific installation.
- ⚙️ **[Environment Setup](./docs/ENVIRONMENT_SETUP.md)** — Detailed guide on configuration variables.
- 🚀 **[Installation & Quick Start](#-quick-start)** — Commands to get the project running.
- 🗄️ **[Database Guide](./docs/DATABASE_GUIDE.md)** — MongoDB setup and data seeding.
- ☁️ **[Cloudinary Guide](./docs/CLOUDINARY_GUIDE.md)** — Media storage configuration.
- 🛠️ **[Development Workflow](./docs/DEVELOPMENT_WORKFLOW.md)** — Architecture, standards, and branching.
- ❓ **[Troubleshooting Guide](./docs/TROUBLESHOOTING.md)** — Solutions for common issues.

---

## 🚀 Quick Start

### 1. Project Initialization
From the root directory, install all dependencies for both frontend and backend:
```bash
npm run install:all
```

### 2. Configure Environment
- Copy `backend/.env.example` to `backend/.env` and fill in the details.
- Copy `frontend/.env.example` to `frontend/.env` and fill in the details.

### 3. Seed the Database
```bash
cd backend
npm run seed
```

### 4. Run Development Servers
Start both frontend and backend concurrently from the root:
```bash
npm run dev
```
- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:5000

---

## 📦 Tech Stack & Core Features

### Tech Stack
- **Frontend**: React 18, Tailwind CSS (Custom), Framer Motion, Socket.IO Client.
- **Backend**: Node.js, Express, MongoDB (Mongoose), Socket.IO, JWT.
- **Desktop/Mobile**: Electron, Capacitor (Android).
- **Storage**: Cloudinary for media assets.

### Key Modules
- **Courses**: Interactive module creation with multi-format file uploads.
- **Assignments**: Comprehensive task management, file submissions, and grading.
- **Assessments**: Real-time MCQ tests with timer, passkeys, and auto-grading.
- **Messages**: Instant peer-to-peer and group chat system.
- **Academic Tools**: Weekly Timetable, Monthly Calendar, Results, and Semester Reports.

---

## 🔐 Demo Credentials

| Role    | Email                 | Password     |
|---------|-----------------------|--------------|
| Faculty | faculty@dept.edu      | password123  |
| Student | cs21001@dept.edu      | pass123      |

---

## 🤝 Contributing

Please follow our **[Development Workflow Guide](./docs/DEVELOPMENT_WORKFLOW.md)** when making changes. Ensure you create a feature branch and follow the established coding conventions.

---

Built with ❤️ for Modern Education.
