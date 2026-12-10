# Course Enrollment Management System (FSD-23)

A full-stack **Course Enrollment Management System** built with **Spring Boot**, **MongoDB**, and **React (Vite)**, following the `sist-springboot-28` architecture.

## Tech Stack
- **Backend:** Java 17, Spring Boot 3.4.1, Spring Security (JWT), Spring Data MongoDB
- **Database:** MongoDB (`users`, `courses`, `enrollments` collections)
- **Frontend:** React 19, Vite, React Router, Lucide Icons

## User Roles & Permissions
| Capability | `STUDENT` | `INSTRUCTOR` |
| :--- | :---: | :---: |
| Register & Log In | ✅ | ✅ |
| View Available Courses | ✅ | ✅ |
| Enroll in Courses (before `startDate`) | ✅ | ❌ |
| View Own Enrollment Status | ✅ | ❌ |
| Create & Delete Courses (with `startDate`) | ❌ | ✅ |
| View Enrolled Students per Course | ❌ | ✅ |

**Critical Business Rule:** Enrollment is strictly rejected (`400 Bad Request`) if `Instant.now().isAfter(course.getStartDate())`.

## API Endpoints
- `POST /api/auth/register` — Register `STUDENT` or `INSTRUCTOR`
- `POST /api/auth/login` — Authenticate and receive JWT
- `GET /api/auth/me` — Get authenticated user
- `GET /api/courses` — List all courses (JWT required)
- `GET /api/courses/instructor` — List instructor's courses (`INSTRUCTOR`)
- `POST /api/courses` — Create course with `startDate` (`INSTRUCTOR`)
- `GET /api/courses/:id/enrollments` — View enrolled students (`INSTRUCTOR`)
- `DELETE /api/courses/:id` — Delete course (`INSTRUCTOR`)
- `POST /api/enrollments` — Enroll in course (`STUDENT`)
- `GET /api/enrollments/my` — View student's enrollments (`STUDENT`)
- `DELETE /api/enrollments/:courseId` — Unenroll before `startDate` (`STUDENT`)

## Running Locally

### 1. Backend (Spring Boot + MongoDB)
```bash
cd backend
cp .env.example .env
mvn spring-boot:run
```
Runs at `http://localhost:8080`.

### 2. Frontend (React + Vite)
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Runs at `http://localhost:5173`.
