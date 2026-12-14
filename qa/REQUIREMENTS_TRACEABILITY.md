# Requirements Traceability Matrix — FSD-23

| ID | Requirement | Backend Implementation | Frontend Implementation | Status |
| :--- | :--- | :--- | :--- | :--- |
| REQ-01 | User registration & login (`STUDENT`, `INSTRUCTOR`) | `AuthController.java` | `LoginPage.jsx`, `RegisterPage.jsx` | BLOCKED (runtime) |
| REQ-02 | JWT-based authentication & protected APIs | `JwtService.java`, `JwtAuthFilter.java`, `SecurityConfig.java` | `client.js`, `AuthContext.jsx` | BLOCKED (runtime) |
| REQ-03 | Role-based access control (APIs & frontend views) | `SecurityConfig.java` | `ProtectedRoute.jsx` | BLOCKED (runtime) |
| REQ-04 | `INSTRUCTOR` creates & manages courses with `startDate` | `CourseController.java` | `InstructorDashboard.jsx` | BLOCKED (runtime) |
| REQ-05 | `STUDENT` views available courses & enrolls | `CourseController.java`, `EnrollmentController.java` | `StudentDashboard.jsx` | BLOCKED (runtime) |
| REQ-06 | `STUDENT` views enrollment status | `EnrollmentController.java` (`/my`) | `StudentDashboard.jsx` | BLOCKED (runtime) |
| REQ-07 | **Critical Rule:** Reject enrollment after `startDate` | `EnrollmentController.java` (`Instant.now().isAfter`) | `StudentDashboard.jsx` (Closed state) | BLOCKED (runtime) |
| REQ-08 | MongoDB persistence (no in-memory storage) | `User`, `Course`, `Enrollment` + `MongoRepository` | — | BLOCKED (no `mongod`) |
| REQ-09 | Environment variables for sensitive config | `application.properties`, `.env.example` | `frontend/.env.example` | PASS (verified) |
| REQ-10 | Frontend production build | — | `npm run build` (`vite build`) | PASS (2.26s, 0 errors) |
| REQ-11 | GitHub repo & `README.md` | `README.md`, `.gitignore`, `collections-diagram.md` | `frontend/` | PASS (pushed to `main`) |
| REQ-12 | Live frontend & backend deployment | — | — | BLOCKED (no hosting creds) |
