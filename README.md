# Course Enrollment Management System (FSD-23)

A full-stack **Course Enrollment Management System** that allows students to browse and enroll in courses and instructors to create courses and manage enrollments, with strict enforcement of course start-date enrollment deadlines.

---

## Tech Stack
- **Frontend:** React 19, Vite, React Router, Lucide Icons
- **Backend:** Node.js, Express, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`
- **Database:** SQLite (`node:sqlite`) with persistent file storage (`backend/data/enrollment.db`)

---

## User Roles & Permissions

| Capability | `STUDENT` | `INSTRUCTOR` |
| :--- | :---: | :---: |
| Register & Log In | ✅ | ✅ |
| View Available Courses | ✅ | ✅ |
| Enroll in Courses (before `startDate`) | ✅ | ❌ |
| View Own Enrollment Status | ✅ | ❌ |
| Create Courses (with `startDate`) | ❌ | ✅ |
| View Enrolled Students per Course | ❌ | ✅ |

**Critical Business Rule:** Enrollment is strictly rejected (`400 Bad Request`) if `currentDate > course.startDate`.

---

## API Endpoints

### Authentication
- `POST /api/auth/register` — Register a new `STUDENT` or `INSTRUCTOR`
- `POST /api/auth/login` — Authenticate and receive a JWT
- `GET /api/auth/me` — Get current authenticated user (JWT required)

### Courses
- `GET /api/courses` — List all courses (JWT required)
- `GET /api/courses/instructor` — List courses created by the logged-in instructor (`INSTRUCTOR` only)
- `POST /api/courses` — Create a new course with `startDate` (`INSTRUCTOR` only)
- `GET /api/courses/:id/enrollments` — View students enrolled in a course (`INSTRUCTOR` only)

### Enrollments
- `POST /api/enrollments` — Enroll in a course; rejects if `currentDate > course.startDate` (`STUDENT` only)
- `GET /api/enrollments/my` — View the logged-in student's enrollments (`STUDENT` only)

---

## Database Schema
- **`users`**: `id` (PK), `name`, `email` (UNIQUE), `password_hash`, `role` (`STUDENT` | `INSTRUCTOR`), `created_at`
- **`courses`**: `id` (PK), `title`, `description`, `start_date`, `instructor_id` (FK → `users.id`), `created_at`
- **`enrollments`**: `id` (PK), `student_id` (FK → `users.id`), `course_id` (FK → `courses.id`), `status` (`ENROLLED`), `enrolled_at`, `UNIQUE(student_id, course_id)`

---

## Running Locally

### 1. Backend
```bash
cd backend
cp .env.example .env
npm install
npm start
```
Backend runs at `http://localhost:5000`.

### 2. Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Frontend runs at `http://localhost:5173`.

---

## Live Deployment Links
- **Frontend:** *(Add deployed URL)*
- **Backend:** *(Add deployed URL)*
