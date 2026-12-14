# Edge Case Test Report — FSD-23

## Business Logic & Edge Cases (Static Verification)
- **Duplicate Enrollment:** Prevented by `enrollmentRepository.existsByStudentIdAndCourseId()` (`409 Conflict`) + MongoDB compound unique index.
- **Expired Course (`currentDate > startDate`):** Rejected in `EnrollmentController.enroll()` (`400 Bad Request`) using server `Instant.now()`.
- **Course Ownership Violation:** Rejected in `CourseController.getCourseEnrollments()` and `deleteCourse()` (`403 Forbidden`).

## Live Edge Case Execution
- **Status:** **BLOCKED** (requires `mvn` and `mongod` to run Spring Boot + Newman/Playwright).
