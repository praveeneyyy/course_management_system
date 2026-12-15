# Course Enrollment Management System · Frontend

[**Open the Vercel app**](https://coursemanagementsystem-opal.vercel.app) · [**Render API**](https://course-management-system-gils.onrender.com) · [Health](https://course-management-system-gils.onrender.com/api/health)

[Spring Boot backend and API documentation](https://github.com/praveeneyyy/course_management_backend)

The React 19 and Vite application supports student enrollment and instructor course management. Public signup is student-only; instructor provisioning is an admin operation in the backend. The backend repository contains the database diagram, API tests and Render build files.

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

## Roles and permissions

Instructor accounts are created by an authenticated administrator, not through public signup.
| Capability | `STUDENT` | `INSTRUCTOR` |
| :--- | :---: | :---: |
| Public signup | ✅ | ❌ |
| Sign in | ✅ | ✅ |
| View Available Courses | ✅ | ✅ |
| Enroll in Courses (before `startDate`) | ✅ | ❌ |
| View Own Enrollment Status | ✅ | ❌ |
| Create & Delete Courses (with `startDate`) | ❌ | ✅ |
| View Enrolled Students per Course | ❌ | ✅ |

**Enrollment deadline** — The server rejects enrollment at or after the course start instant with HTTP 400.

## API Endpoints
- `POST /api/auth/register` — Create a student account
- `POST /api/auth/instructors` — Create an instructor as an authenticated admin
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

## Catalog navigation

Filter by subject or start status, sort results and browse nine courses per page. Select a title for full details. The enrollment deadline follows the server clock. Times display in your local timezone.

## Flashcards

Select Flashcard on any course, then click the card or use Enter or Space to reveal the answer. Previous and next follow your active filters across pages. Press Escape to return to the catalog. Questions come from the authenticated course API.

## Instructor access

Public registration creates students only. To set up the first admin, the database owner must verify the intended account holder and change the role of that specific student record in the application’s MongoDB `users` collection to `ADMIN` by its unique ID. Sign out and back in, then use **Add instructor** on the admin dashboard. Share initial credentials privately. Existing instructors can still sign in.
