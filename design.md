# Design Specification: Course Enrollment Management System

## 1. Design Philosophy
The interface is an **academic-utility workspace** designed for clarity, unambiguous rule enforcement, and zero visual clutter. Because evaluation focuses on **date-based validation, role control, and end-to-end execution**, every screen must make the following immediately obvious:
1. Who is logged in and what their role is (`STUDENT` or `INSTRUCTOR`).
2. Whether a course is **Open** or **Closed** for enrollment based on its `startDate`.
3. Immediate, specific feedback when an action succeeds or is rejected.

---

## 2. Design Tokens

### 2.1 Color Palette
| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--bg-canvas` | `#F8FAFC` | Page background |
| `--bg-surface` | `#FFFFFF` | Cards, tables, modals, forms |
| `--text-primary` | `#0F172A` | Headings, primary labels |
| `--text-secondary` | `#475569` | Descriptions, metadata, dates |
| `--border-default` | `#E2E8F0` | Card borders, table dividers, inputs |
| `--accent-primary` | `#1D4ED8` | Primary buttons, active nav links |
| `--accent-hover` | `#1E40AF` | Primary button hover state |
| `--status-open-bg` | `#DCFCE7` | "Open for Enrollment" / "Enrolled" badge background |
| `--status-open-text` | `#166534` | "Open for Enrollment" / "Enrolled" badge text |
| `--status-closed-bg` | `#FEE2E2` | "Enrollment Closed" / error banner background |
| `--status-closed-text` | `#991B1B` | "Enrollment Closed" / error banner text |

### 2.2 Typography
- **Font Family:** `Inter`, system-ui, -apple-system, sans-serif.
- **Scale:**
  - Page Title: `24px` / `1.5rem`, `font-weight: 700`
  - Section / Card Title: `18px` / `1.125rem`, `font-weight: 600`
  - Body: `14px` / `0.875rem`, `font-weight: 400`
  - Metadata / Badges: `12px` / `0.75rem`, `font-weight: 500`

### 2.3 Layout & Spacing
- **Max Container Width:** `1120px`, centered with `24px` horizontal padding on desktop, `16px` on mobile.
- **Card Padding:** `20px`, `border-radius: 8px`, `1px solid var(--border-default)`.
- **Responsive Breakpoints:** Mobile (`< 640px`), Tablet (`640px–1024px`), Desktop (`> 1024px`).

---

## 3. Screen & Workflow Specifications

### 3.1 Authentication Pages (`/login`, `/register`)
- Centered single-card layout (`max-width: 420px`).
- **Register Form:** Name, Email, Password, Role selector (`STUDENT` / `INSTRUCTOR`).
- **Login Form:** Email, Password.
- Inline validation errors and server error banner (e.g., *"Invalid email or password"*).
- On success: store JWT, redirect to `/student/dashboard` or `/instructor/dashboard` based on role.

### 3.2 Student Dashboard (`/student/dashboard`)
- **Top Navigation Bar:** App title, User name + `STUDENT` role badge, Logout button.
- **Tab / Section 1: Available Courses**
  - Grid or table of courses showing: **Title**, **Description**, **Instructor**, **Start Date** (formatted clearly, e.g., `Dec 15, 2026`), and **Status Badge** (`Open` vs. `Closed`).
  - **Action Button:**
    - If `currentDate <= startDate` and not yet enrolled: Active **"Enroll"** button.
    - If already enrolled: Disabled **"Enrolled"** badge/button.
    - If `currentDate > startDate`: Disabled **"Enrollment Closed"** button with tooltip/caption: *"Enrollment closed after start date."*
- **Tab / Section 2: My Enrollments**
  - List/table of courses the student is enrolled in, showing Course Title, Start Date, Enrolled Date, and Status (`ENROLLED`).

### 3.3 Instructor Dashboard (`/instructor/dashboard`)
- **Top Navigation Bar:** App title, User name + `INSTRUCTOR` role badge, Logout button.
- **Create Course Panel/Modal:**
  - Fields: Course Title, Description, Start Date (date/datetime picker).
  - Submit button with loading state and inline validation.
- **My Courses List:**
  - Displays all courses created by the instructor with Start Date, Status (`Upcoming` / `Started`), and Enrolled Student Count.
  - **"View Enrolled Students"** action per course: expands or opens a panel listing enrolled students (Name, Email, Enrollment Date).

---

## 4. Interaction & Error States
- **Loading:** Skeleton rows or spinner on data fetch; disabled submit button during API calls.
- **Empty States:** Clear message when no courses exist or no students are enrolled yet.
- **Deadline Rejection:** If a student attempts to enroll after `startDate` (e.g., via stale UI), display the backend's `400` error message prominently: *"Enrollment rejected: Course has already started."*
