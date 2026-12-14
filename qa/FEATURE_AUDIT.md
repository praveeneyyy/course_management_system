# Feature Audit — FSD-23

## Stack Identified
- **Backend:** Java 17, Spring Boot 3.4.1, Spring Security (JWT `jjwt 0.12.6`), Spring Data MongoDB
- **Database:** MongoDB (`users`, `courses`, `enrollments`)
- **Frontend:** React 19, Vite 6, React Router 7, Lucide Icons

## Static Code Audit Findings
- **Authentication:** `AuthController` hashes passwords with `BCryptPasswordEncoder` and never returns `passwordHash` in responses.
- **RBAC:** `SecurityConfig` enforces `ROLE_INSTRUCTOR` on `POST /api/courses`, `GET /api/courses/instructor`, `GET /api/courses/*/enrollments`, `DELETE /api/courses/*`, and `ROLE_STUDENT` on `/api/enrollments/**`.
- **Deadline Policy:** Server uses authoritative `Instant.now().isAfter(course.getStartDate())` in `EnrollmentController.enroll()`.
- **Frontend Build:** `npm run build` succeeded in 2.26s (`dist/assets/index-BvLBlGFY.js`, `0` errors).
