# Course Enrollment Management System · Frontend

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
