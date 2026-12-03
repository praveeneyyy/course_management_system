# Product Requirements Document (PRD): Course Enrollment Management System

**Assignment ID:** FSD-23  
**Version:** 1.0  
**Status:** Approved for Implementation  

---

## 1. Objective
Design and develop a full-stack **Course Enrollment Management System** that enables students to browse and enroll in courses and instructors to create courses and manage student enrollments. The system must strictly enforce enrollment deadlines based on course start dates and persist all data in a relational or document database.

---

## 2. User Roles & Permissions (RBAC)

| Capability | `STUDENT` | `INSTRUCTOR` |
| :--- | :---: | :---: |
| Register & Log In | ✅ | ✅ |
| View Available Courses | ✅ | ✅ |
| Enroll in Available Courses (before `startDate`) | ✅ | ❌ |
| View Own Enrolled Courses & Status | ✅ | ❌ |
| Create & Manage Courses (with `startDate`) | ❌ | ✅ |
| View Enrolled Students per Course | ❌ | ✅ |

---

## 3. Functional Requirements

### 3.1 Authentication & Authorization
- **User Registration:** Users can register with name, email, password, and role (`STUDENT` or `INSTRUCTOR`). Passwords must be hashed before storage.
- **User Login:** Users authenticate with email and password and receive a signed **JWT (JSON Web Token)** containing `userId` and `role`.
- **Protected APIs:** All course and enrollment endpoints require a valid JWT in the `Authorization: Bearer <token>` header.
- **Role-Based Access Control (RBAC):**
  - Backend middleware must verify both JWT validity and user role before executing protected operations.
  - Frontend routes and dashboards must render views appropriate to the authenticated user's role and redirect unauthorized access.

### 3.2 Course Management (`INSTRUCTOR`)
- Instructors can create courses with at least:
  - `title` (string, required)
  - `description` (string, required)
  - `startDate` (ISO 8601 date/datetime, required)
- Instructors can view and manage courses they created.
- All course data must be persisted in the database and fetched dynamically via backend APIs.

### 3.3 Course Enrollment (`STUDENT`)
- Students can view all available courses fetched dynamically from the database.
- Students can enroll in a course if the enrollment deadline has not passed.
- Duplicate enrollments for the same `(studentId, courseId)` pair must be prevented.
- Students can view their enrolled courses and current enrollment status (e.g., `ENROLLED`).
- Instructors can view the list of students enrolled in their courses.

---

## 4. Critical Business Rule
> [!CAUTION]
> **Enrollment Deadline Enforcement:**  
> Enrollment **must not** be allowed after the course `startDate`.  
> Any enrollment attempt where `currentDate > course.startDate` must be rejected by the backend API (HTTP `400 Bad Request` or `403 Forbidden`) with a clear error message, and the frontend UI must clearly indicate that enrollment is closed.

---

## 5. Technical Constraints (Mandatory)
1. **Database Persistence:** All users, courses, and enrollments must persist in a database. Hardcoded or in-memory storage is strictly prohibited.
2. **Source of Truth:** Backend APIs must reflect actual database state at all times.
3. **Security:** JWT authentication and role validation are mandatory on all protected routes.
4. **Configuration:** Sensitive configuration (database URI, JWT secret, port) must be stored in environment variables (`.env`), never committed to source control.

---

## 6. Submission & Deployment Requirements
- **GitHub Repository:**
  - Separate, clean `/frontend` and `/backend` folders.
  - Clear, meaningful commit history.
  - Mandatory `README.md` containing: project overview, tech stack, user roles & permissions, API endpoints, database schema, local setup steps, and live deployment links.
- **Live Deployment:**
  - Live deployed Frontend URL.
  - Live deployed Backend URL connected to a live database.
