# SkillSync – AI-Powered Internship & Skill Match Platform

A full MERN-stack application that matches students to internships using a
transparent, weighted skill-matching algorithm, and gives students a
personalized learning roadmap for the skills they're missing.

## Project structure

```
skillsync/
├── backend/                 Express + MongoDB API
│   ├── config/db.js
│   ├── models/               User, StudentProfile, RecruiterProfile, Internship, Application, Notification
│   ├── middleware/            auth (JWT + RBAC), upload (resume via multer)
│   ├── controllers/
│   ├── routes/
│   ├── utils/
│   │   ├── matchingEngine.js   the core scoring algorithm
│   │   ├── learningRoadmap.js  skill -> curated resource map
│   │   ├── skillExtractor.js   resume keyword -> skill suggestions
│   │   └── seedData.js         demo data seeder
│   └── server.js
└── frontend/                 React (Vite) SPA
    └── src/
        ├── pages/             landing, auth, student/*, recruiter/*, admin/*
        ├── components/        Navbar, ProtectedRoute, MatchRing
        ├── context/AuthContext.jsx
        └── api/axios.js
```

## How the matching algorithm works

For every internship, each required skill has a `weight` (1–3, how much it
matters) and a `mandatory` flag. For every student skill, there's a `level`
(1–3, beginner/intermediate/advanced). The score is:

```
score = 100 × ( Σ weight_i × (studentLevel_i / 3) for matched skills ) / Σ weight_i (all required skills)
```

If any **mandatory** skill is missing, the score is capped at 60 regardless
of how strong the rest of the match is — so a critical gap is never hidden
by unrelated strengths. This is intentionally rules-based (not a black-box
ML model) so both students and recruiters can see *why* a score was
produced. See `backend/utils/matchingEngine.js` for the full implementation
and comments.

The "missing skills" this produces feed directly into
`utils/learningRoadmap.js`, which maps each gap to curated learning
resources for the student's personalized roadmap.

## Prerequisites

- Node.js 18+ and npm
- MongoDB running locally (or a free MongoDB Atlas cluster)

## Setup

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
# edit .env if your MongoDB URI or JWT secret differ from the defaults
npm run seed     # creates demo admin/recruiter/student accounts + sample internships
npm run dev      # starts the API on http://localhost:5000
```

Demo accounts created by `npm run seed`:

| Role      | Email                          | Password      |
|-----------|---------------------------------|----------------|
| Admin     | admin@skillsync-demo.com       | Admin@123      |
| Recruiter | recruiter@skillsync-demo.com   | Recruit@123    |
| Student   | student@skillsync-demo.com     | Student@123    |

### 2. Frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev      # starts the app on http://localhost:5173
```

The Vite dev server proxies `/api` and `/uploads` requests to
`http://localhost:5000`, so no extra CORS configuration is needed in dev.

## Feature checklist (maps to the project brief)

- **Role-based auth** — JWT-based login/register for student, recruiter, admin (`middleware/auth.js`)
- **Student profile + resume upload** — skills, education, projects, resume file (PDF/DOC/DOCX) with automatic skill-suggestion from parsed resume text
- **Skill-based matching** — `utils/matchingEngine.js`, used for recommendations, internship browsing, and applicant ranking
- **Missing-skill roadmap** — `utils/learningRoadmap.js` + `/api/students/roadmap/:internshipId`
- **Recruiter internship management** — post/edit/close/delete, applicants ranked by match score, status pipeline (applied → shortlisted → selected/rejected)
- **Admin panel** — verify recruiter accounts, activate/deactivate users, platform-wide stats
- **Notifications** — created on application submit and status change (`/api/notifications`)
- **Dashboards** — student (top matches + profile completeness), recruiter (postings + applicant counts), admin (platform stats)

## Notes & next steps if you extend this

- The resume-to-skill extraction is a simple keyword matcher (see
  `utils/skillExtractor.js`), not a trained NLP model — intentional for an
  MVP; swapping in an actual NLP/embedding-based extractor is a natural
  "v2" improvement.
- Notifications are stored but there's no real-time push (WebSocket/SSE) —
  the frontend would need to poll `/api/notifications` or you'd add
  Socket.io for live updates.
- File uploads are stored on local disk (`backend/uploads/`); for a real
  deployment swap in S3 or similar.
