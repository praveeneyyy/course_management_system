import crypto from 'node:crypto';
import db from '../config/db.js';

export function enrollInCourse(req, res) {
  try {
    const { courseId } = req.body;
    if (!courseId) {
      return res.status(400).json({ error: 'courseId is required.' });
    }

    const course = db
      .prepare('SELECT id, title, start_date AS startDate FROM courses WHERE id = ?')
      .get(courseId);

    if (!course) {
      return res.status(404).json({ error: 'Course not found.' });
    }

    // Critical Business Rule: Enrollment must not be allowed after the course start date.
    const now = new Date();
    const startDate = new Date(course.startDate);
    if (now > startDate) {
      return res.status(400).json({
        error: 'Enrollment rejected: Course start date has already passed.',
      });
    }

    const existing = db
      .prepare('SELECT id FROM enrollments WHERE student_id = ? AND course_id = ?')
      .get(req.user.userId, courseId);

    if (existing) {
      return res.status(409).json({ error: 'You are already enrolled in this course.' });
    }

    const id = crypto.randomUUID();
    db.prepare(
      'INSERT INTO enrollments (id, student_id, course_id, status) VALUES (?, ?, ?, ?)'
    ).run(id, req.user.userId, courseId, 'ENROLLED');

    const enrollment = db
      .prepare(
        `SELECT
          e.id,
          e.student_id AS studentId,
          e.course_id AS courseId,
          e.status,
          e.enrolled_at AS enrolledAt
        FROM enrollments e
        WHERE e.id = ?`
      )
      .get(id);

    return res.status(201).json({ enrollment });
  } catch (err) {
    console.error('enrollInCourse error:', err);
    return res.status(500).json({ error: 'Failed to enroll in course.' });
  }
}

export function getMyEnrollments(req, res) {
  try {
    const rows = db
      .prepare(
        `SELECT
          e.id,
          e.status,
          e.enrolled_at AS enrolledAt,
          c.id AS courseId,
          c.title AS courseTitle,
          c.description AS courseDescription,
          c.start_date AS startDate,
          u.name AS instructorName
        FROM enrollments e
        JOIN courses c ON e.course_id = c.id
        JOIN users u ON c.instructor_id = u.id
        WHERE e.student_id = ?
        ORDER BY datetime(e.enrolled_at) DESC`
      )
      .all(req.user.userId);

    return res.status(200).json({ enrollments: rows });
  } catch (err) {
    console.error('getMyEnrollments error:', err);
    return res.status(500).json({ error: 'Failed to fetch enrollments.' });
  }
}

export function unenrollFromCourse(req, res) {
  try {
    const { courseId } = req.params;
    const course = db
      .prepare('SELECT id, start_date AS startDate FROM courses WHERE id = ?')
      .get(courseId);

    if (!course) {
      return res.status(404).json({ error: 'Course not found.' });
    }

    if (new Date() > new Date(course.startDate)) {
      return res.status(400).json({
        error: 'Cannot unenroll after the course start date has passed.',
      });
    }

    const result = db
      .prepare('DELETE FROM enrollments WHERE student_id = ? AND course_id = ?')
      .run(req.user.userId, courseId);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Enrollment not found.' });
    }

    return res.status(200).json({ message: 'Unenrolled successfully.' });
  } catch (err) {
    console.error('unenrollFromCourse error:', err);
    return res.status(500).json({ error: 'Failed to unenroll from course.' });
  }
}
