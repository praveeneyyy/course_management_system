# Database Verification — MongoDB

- **Collections Defined:** `users`, `courses`, `enrollments` (see [collections-diagram.md](../collections-diagram.md)).
- **Unique Indexes:**
  - `users.email` (`@Indexed(unique = true)`)
  - `enrollments.(studentId, courseId)` (`@CompoundIndex(..., unique = true)`)
- **Live Verification Status:** **BLOCKED** (`mongod` and `mongosh` are not installed in this environment).
