# 🎓 EduLMS – Faculty Module (MERN Stack)

A production-grade, light-themed Faculty LMS built with MongoDB, Express, React, and Node.js.

---

## 📁 Project Structure

```
lms-faculty/
├── backend/          ← Node.js + Express + MongoDB API
└── frontend/         ← React.js SPA
```

---

## 🚀 Quick Start

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env        # Fill in your MONGO_URI, JWT_SECRET, Cloudinary keys
npm run seed                # Seed demo data
npm run dev                 # Start on http://localhost:5000
```

### 2. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env        # Set REACT_APP_API_URL=http://localhost:5000/api
npm start                   # Start on http://localhost:3000
```

---

## 🔐 Demo Credentials

| Role    | Email                 | Password     |
|---------|-----------------------|--------------|
| Faculty | faculty@dept.edu      | password123  |
| Student | cs21001@dept.edu      | pass123      |

---

## 🗂️ API Endpoints

| Method | Route                              | Description                  |
|--------|------------------------------------|------------------------------|
| POST   | /api/auth/login                    | Login                        |
| POST   | /api/auth/register                 | Register                     |
| GET    | /api/auth/me                       | Get current user             |
| GET    | /api/courses?year=3                | Get all courses              |
| POST   | /api/courses                       | Create course                |
| POST   | /api/courses/:id/files             | Upload file to course        |
| GET    | /api/assignments?year=3            | Get assignments              |
| POST   | /api/assignments                   | Create assignment            |
| PUT    | /api/assignments/:id/grade/:sid    | Grade a submission           |
| POST   | /api/assessments                   | Create MCQ test              |
| POST   | /api/assessments/:id/verify-passkey| Verify pass key              |
| POST   | /api/assessments/:id/submit        | Submit MCQ answers           |
| GET    | /api/timetable?year=3              | Get timetable                |
| POST   | /api/timetable                     | Create/update timetable      |
| GET    | /api/results                       | Get all results (faculty)    |
| GET    | /api/reports?year=3                | Get reports                  |
| GET    | /api/messages/contacts             | Get chat contacts            |
| GET    | /api/messages/:userId              | Get conversation             |
| POST   | /api/messages/:userId              | Send message                 |

---

## 🎨 Design System

| Token      | Value     |
|------------|-----------|
| Sky Blue   | #7DD3FC   |
| Pastel Blue| #E0F2FE   |
| Lavender   | #EDE9FE   |
| Mint Green | #DCFCE7   |
| Background | #F8FAFC   |
| Dark Text  | #334155   |
| Accent     | #38BDF8   |

---

## 📦 Tech Stack

- **Frontend**: React 18, React Router v6, Axios, Socket.IO Client, React Hot Toast
- **Backend**: Node.js, Express 4, Mongoose 8, Socket.IO, JWT, Multer, Cloudinary, XLSX
- **Database**: MongoDB (local or Atlas)
- **Auth**: JWT Bearer tokens with role-based access (faculty / student / admin)
- **File Storage**: Cloudinary (swap to AWS S3 by replacing uploadMiddleware.js)

---

## 🧩 Modules

1. **Courses** – Create folders, upload PDF/PPTX/DOCX/Videos, manage files
2. **Assignments** – Full CRUD, file submissions, grading with feedback
3. **Assessment (MCQ)** – Timer tests, pass key access, auto-evaluation, shuffle
4. **Timetable** – Weekly grid schedule per year group
5. **Calendar** – Monthly view with event highlights
6. **Results** – Assignment + MCQ scores with grade computation
7. **Reports** – CAT 1, CAT 2, Semester marks management
8. **Messages** – Real-time faculty↔student chat via Socket.IO

---

## ☁️ Deployment

### Backend (Render / Railway)
1. Set environment variables in your hosting dashboard
2. Set `NODE_ENV=production`
3. Push to GitHub → auto-deploy

### Frontend (Vercel / Netlify)
1. Set `REACT_APP_API_URL` to your deployed backend URL
2. `npm run build` → deploy `build/` folder

---

Built with ❤️ — Clean, light, and production-ready.
