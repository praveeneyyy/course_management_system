# Database Integrity Report — FSD-23

## Schema & Index Review
- `users`: `email` has `@Indexed(unique = true)`.
- `enrollments`: `(studentId, courseId)` has `@CompoundIndex(name = "student_course_idx", def = "{'studentId': 1, 'courseId': 1}", unique = true)`.
- `courses`: stores `startDate` as UTC `Instant`.

## Live MongoDB & Concurrency Testing
- **Status:** **BLOCKED** (`mongod` and `mongosh` are not installed in this environment).
