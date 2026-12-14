# Security Audit — FSD-23

| Check | Result | Notes |
| :--- | :--- | :--- |
| Password Hashing | PASS | `BCryptPasswordEncoder` used in `AuthController.register()` |
| Sensitive Response Fields | PASS | `passwordHash` is never serialized in auth responses |
| JWT Verification | PASS | `JwtAuthFilter` verifies HMAC-SHA signature via `JwtService` |
| Backend RBAC | PASS | `SecurityConfig` enforces `ROLE_INSTRUCTOR` and `ROLE_STUDENT` |
| Course Ownership (BOLA) | PASS | `CourseController` checks `course.getInstructorId().equals(auth.getName())` |
| Duplicate Enrollment Race | PASS | Compound unique index `(studentId, courseId)` on `Enrollment` |
| Secrets in Git | PASS | `.env` is excluded in `.gitignore`; `application.properties` uses env vars |
