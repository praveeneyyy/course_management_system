# Architecture Document: Course Enrollment Management System

## 1. System Architecture
The system follows a decoupled **Client–Server REST Architecture** with a React SPA frontend, a Node.js/Express REST API backend, and a PostgreSQL database.

```mermaid
flowchart LR
    Client["Frontend SPA (React + Vite)"] -->|"HTTPS + JWT (Bearer)"| API["Backend REST API (Node.js / Express)"]
    API -->|"JWT + Role Middleware"| Routes["Auth / Courses / Enrollments"]
    Routes -->|"ORM / SQL"| DB[("PostgreSQL Database")]
```

---

## 2. Repository Folder Structure
```text
course-enrollment-management/
├── frontend/                  # React + Vite SPA
│   ├── src/
│   │   ├── api/               # Axios/fetch client with JWT interceptor
│   │   ├── components/        # Reusable UI & ProtectedRoute
│   │   ├── context/           # AuthContext (user, role, token)
│   │   ├── pages/             # Login, Register, StudentDashboard, InstructorDashboard
│   │   └── App.jsx
│   ├── .env.example
│   └── package.json
├── backend/                   # Node.js + Express API
│   ├── src/
│   │   ├── config/            # DB connection & env config
│   │   ├── middleware/        # authenticateJWT, authorizeRole
│   │   ├── controllers/       # authController, courseController, enrollmentController
│   │   ├── routes/            # authRoutes, courseRoutes, enrollmentRoutes
│   │   └── server.js
│   ├── .env.example
│   └── package.json
├── prd.md
├── design.md
├── architecture.md
└── README.md
```

---

## 3. Database Schema

```mermaid
erDiagram
    USERS ||--o{ COURSES : "creates (INSTRUCTOR)"
    USERS ||--o{ ENROLLMENTS : "enrolls (STUDENT)"
    COURSES ||--o{ ENROLLMENTS : "has"

    USERS {
        uuid id PK
        string name
        string email UK
        string password_hash
        enum role "STUDENT | INSTRUCTOR"
        timestamp created_at
    }

    COURSES {
        uuid id PK
        string title
        text description
        timestamp start_date
        uuid instructor_id FK
        timestamp created_at
    }

    ENROLLMENTS {
        uuid id PK
        uuid student_id FK
        uuid course_id FK
        enum status "ENROLLED"
        timestamp enrolled_at
    }
```

### Key Constraints
- `users.email`: `UNIQUE NOT NULL`
- `enrollments`: `UNIQUE (student_id, course_id)` to prevent duplicate enrollments.
- `courses.start_date`: `NOT NULL` (stored in UTC).

---

## 4. API Contract

### 4.1 Authentication (`/api/auth`)
| Method | Endpoint | Access | Request Body | Response |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | `{ name, email, password, role }` | `201 Created` `{ user, token }` |
| `POST` | `/api/auth/login` | Public | `{ email, password }` | `200 OK` `{ user, token }` |

### 4.2 Courses (`/api/courses`)
| Method | Endpoint | Access | Request Body | Response |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/courses` | Authenticated (`STUDENT`, `INSTRUCTOR`) | — | `200 OK` `[ { id, title, description, startDate, instructorName } ]` |
| `POST` | `/api/courses` | `INSTRUCTOR` only | `{ title, description, startDate }` | `201 Created` `{ course }` |
| `GET` | `/api/courses/:id/enrollments` | `INSTRUCTOR` only | — | `200 OK` `[ { studentId, name, email, enrolledAt } ]` |

### 4.3 Enrollments (`/api/enrollments`)
| Method | Endpoint | Access | Request Body | Response |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/enrollments` | `STUDENT` only | `{ courseId }` | `201 Created` `{ enrollment }` |
| `GET` | `/api/enrollments/my` | `STUDENT` only | — | `200 OK` `[ { id, course, status, enrolledAt } ]` |

### 4.4 Critical Business Rule Enforcement (`POST /api/enrollments`)
1. Verify JWT and confirm `req.user.role === 'STUDENT'`.
2. Fetch course by `courseId` from the database (`404` if not found).
3. Compare `new Date() > new Date(course.startDate)`:
   - If true, **reject immediately** with `400 Bad Request`:
     ```json
     { "error": "Enrollment rejected: Course start date has already passed." }
     ```
4. Check for existing enrollment (`409 Conflict` if already enrolled).
5. Insert into `enrollments` table and return `201 Created`.

---

## 5. Security & Deployment
- **Passwords:** Hashed using `bcrypt` (salt rounds ≥ 10).
- **JWT:** Signed with `process.env.JWT_SECRET`, expiration `24h`.
- **Environment Variables:**
  - Backend: `PORT`, `DATABASE_URL`, `JWT_SECRET`, `CORS_ORIGIN`
  - Frontend: `VITE_API_BASE_URL`
- **Live Deployment:**
  - **Frontend:** Vercel or Netlify (connected to `/frontend`).
  - **Backend & Database:** Render or Railway (connected to `/backend` + managed PostgreSQL).
