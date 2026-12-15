# Course Enrollment Management System · Frontend

[**Open the Vercel app**](https://coursemanagementsystem-opal.vercel.app) · [**Render API**](https://course-management-system-gils.onrender.com) · [Health](https://course-management-system-gils.onrender.com/api/health)

[Live application](https://coursemanagementsystem-opal.vercel.app) · [Spring Boot backend and API documentation](https://github.com/praveeneyyy/course_management_backend)

The React 19 and Vite application supports student enrollment and instructor course management. The backend repository contains the database diagram, API tests and Render build files.

## Local development

Start the backend on port 8080 using its README. Then run:

```sh
cd frontend
npm ci
npm run dev
```

Open http://localhost:5173. The default development API is http://localhost:8080/api. Set VITE_API_BASE_URL to override it. Never put database credentials or signing keys in frontend variables.

## Deployment

Vercel builds the `frontend` directory with `npm run build` and serves `dist`. The rewrites in `frontend/vercel.json` forward /api requests to Render and support client-side routes.

The qa directory contains historical project reports.

## Permissions and API

## Roles and permissions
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


- `PATCH /api/courses/{id}` — owner updates the description.

## Workspace tools

Search and sort courses, filter by start time and download an enrolled course as a calendar event. Instructors can search their own rosters and download the matching students as CSV. Keep exported student data private.
