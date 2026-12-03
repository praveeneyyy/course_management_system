# Gamified Frontend Design Specification: Course Enrollment System

## 1. Design Philosophy
Transform the **Course Enrollment Management System** from a static utility into an engaging, high-craft learning portal. Every gamification element must reinforce **real user goals**:
- **Clarity & Urgency:** Make `startDate` enrollment deadlines feel like actionable quests (*"Early Bird"*) rather than dry timestamps.
- **Momentum & Mastery:** Reward students for enrolling, exploring diverse subjects, and completing milestones.
- **Minimal & Executive:** Keep the base canvas clean (`#F8FAFC` / `#FFFFFF`) so gamified accents (XP gold, streak flame, mastery emerald) pop with purpose without visual clutter.

---

## 2. Gamified Design Tokens

| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--accent-primary` | `#4F46E5` | Primary CTAs, active tabs, level ring |
| `--xp-gold` | `#F59E0B` | XP progress bar, level badges, `+XP` toasts |
| `--streak-flame` | `#EA580C` | Active streak counter & flame icon |
| `--mastery-emerald` | `#059669` | Unlocked achievements, `ENROLLED` status |
| `--urgency-rose` | `#E11D48` | Deadline countdown (`< 24h`), `Closed` state |
| `--rank-violet` | `#7C3AED` | Rare/epic achievement borders & cohort rank |

---

## 3. Core Gamification Mechanics & UI Components

### 3.1 XP & Leveling Header (`Navbar`)
- **Level Pill:** Displays current level (e.g., `LVL 3 · Scholar`) next to the user's name.
- **XP Progress Bar:** Compact `120px` linear bar showing progress toward the next level (e.g., `240 / 300 XP`).
- **XP Triggers:**
  - `+50 XP` — Enrolling in a course.
  - `+25 XP` — *Early Bird* bonus (enrolling ≥ 7 days before `startDate`).
  - `+100 XP` — Completing 3+ enrollments across different categories.

### 3.2 Achievement Badges (`AchievementsPanel`)
A clean horizontal strip or modal showcasing locked (grayscale, dashed border) vs. unlocked (full color, subtle glow) badges:
- **First Step:** Enroll in your first course.
- **Early Bird:** Enroll at least 7 days before a course's `startDate`.
- **Polymath:** Enroll in 3 or more courses.
- **Deadline Sprinter:** Enroll within 24 hours of a course's `startDate`.

### 3.3 Deadline Countdown & Quest Cards (`CourseCard`)
- **Live Countdown Pill:** Replaces static dates for upcoming courses:
  - `> 7 days`: Green pill — *"Early Bird Bonus (+25 XP)"*
  - `1–7 days`: Amber pill — *"Starts in 4d 12h"*
  - `< 24 hours`: Rose pulse pill — *"Closing soon: 6h left"*
  - `Past startDate`: Muted/disabled — *"Enrollment Closed"*
- **Category Accent Stripe:** `3px` top border color-coded by subject.

### 3.4 Streak Counter (`StreakWidget`)
- Displays consecutive days/weeks of active platform engagement with a flame icon (`🔥 5-Day Streak`) and a subtle tooltip explaining how to keep the streak alive.

### 3.5 Enrollment Celebration & Micro-Interactions
- **Enroll Action:** Clicking **Enroll Now** triggers:
  1. Button morphs to a checkmark (`Enrolled ✓`).
  2. Lightweight CSS/canvas confetti burst.
  3. Floating `+50 XP` toast notification at the top-right.
- **Motion Rules:** Use `cubic-bezier(0.16, 1, 0.3, 1)` for all card entrances and progress bar fills, and respect `@media (prefers-reduced-motion: reduce)`.

---

## 4. Backend & Data Extension Blueprint

To persist gamification state in the database (no fake/hardcoded stats):

### Database Tables
- `user_gamification`: `user_id` (PK/FK), `xp` (INTEGER), `level` (INTEGER), `streak_days` (INTEGER), `last_active_date` (TEXT)
- `user_achievements`: `id` (PK), `user_id` (FK), `badge_key` (TEXT), `unlocked_at` (TEXT), `UNIQUE(user_id, badge_key)`

### API Endpoints
- `GET /api/gamification/me` — Returns `{ xp, level, nextLevelXp, streakDays, achievements[] }`.
- Automatically award XP & check achievement unlocks inside `POST /api/enrollments` upon successful enrollment.
