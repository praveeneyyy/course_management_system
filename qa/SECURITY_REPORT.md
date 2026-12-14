# Security Report — FSD-23

## Dependency Security (`npm audit`)
- **Command:** `cd frontend; npm audit --json`
- **Result:** **PASS** — `0` vulnerabilities (`critical: 0, high: 0, moderate: 0, low: 0`).

## OWASP & Application Security Review (Static)
| Area | Status | Evidence |
| :--- | :--- | :--- |
| Password Hashing | PASS | `BCryptPasswordEncoder` in `AuthController.java` |
| JWT Signature & Expiry | PASS | `JwtService.java` (HMAC-SHA, 24h expiry) |
| Role-Based Access Control | PASS | `SecurityConfig.java` (`ROLE_INSTRUCTOR`, `ROLE_STUDENT`) |
| BOLA / Course Ownership | PASS | `CourseController.java` verifies `course.getInstructorId().equals(auth.getName())` |
| Duplicate Enrollment Race | PASS | Compound unique index `(studentId, courseId)` on `Enrollment` |
| Secrets Management | PASS | `.env` excluded via `.gitignore`; `application.properties` uses env vars |
| Live Penetration / Brute-Force Test | BLOCKED | Backend server cannot start without `mvn` and `mongod` |
