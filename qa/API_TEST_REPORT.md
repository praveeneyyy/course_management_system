# API Test Report — FSD-23

- **Postman Collection:** [FSD23_Course_Enrollment.postman_collection.json](FSD23_Course_Enrollment.postman_collection.json)
- **Postman Environment:** [FSD23_Course_Enrollment.postman_environment.json](FSD23_Course_Enrollment.postman_environment.json)

## Execution Status
- **Status:** **BLOCKED**
- **Blocker:** `mvn` (Maven) and `mongod` (MongoDB) and `newman` are not installed in this environment, so the Spring Boot API server could not be started for live Newman execution.
- **To Execute Locally:**
  1. Start MongoDB (`mongod`) and Spring Boot (`cd backend && mvn spring-boot:run`).
  2. Run `newman run qa/FSD23_Course_Enrollment.postman_collection.json -e qa/FSD23_Course_Enrollment.postman_environment.json`.
