import crypto from 'node:crypto';
import db from '../config/db.js';

export function getAllCourses(req, res) {
  try {
    const rows = db
      .prepare(
        `SELECT
          c.id,
          c.title,
          c.description,
          c.start_date AS startDate,
          c.instructor_id AS instructorId,
          u.name AS instructorName,
          c.created_at AS createdAt,
          (SELECT COUNT(*) FROM enrollments e WHERE e.course_id = c.id) AS enrolledCount
        FROM courses c
        JOIN users u ON c.instructor_id = u.id
        ORDER BY datetime(c.start_date) ASC`
      )
      .all();

    return res.status(200).json({ courses: rows });
  } catch (err) {
    console.error('getAllCourses error:', err);
    return res.status(500).json({ error: 'Failed to fetch courses.' });
  }
}

export function getInstructorCourses(req, res) {
  try {
    const rows = db
      .prepare(
        `SELECT
          c.id,
          c.title,
          c.description,
          c.start_date AS startDate,
          c.instructor_id AS instructorId,
          c.created_at AS createdAt,
          (SELECT COUNT(*) FROM enrollments e WHERE e.course_id = c.id) AS enrolledCount
        FROM courses c
        WHERE c.instructor_id = ?
        ORDER BY datetime(c.created_at) DESC`
      )
      .all(req.user.userId);

    return res.status(200).json({ courses: rows });
  } catch (err) {
    console.error('getInstructorCourses error:', err);
    return res.status(500).json({ error: 'Failed to fetch instructor courses.' });
  }
}

export function createCourse(req, res) {
  try {
    const { title, description, startDate } = req.body;

    if (!title || !description || !startDate) {
      return res.status(400).json({ error: 'Title, description, and startDate are required.' });
    }

    const parsedDate = new Date(startDate);
    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({ error: 'Invalid startDate format. Provide a valid ISO date.' });
    }

    const id = crypto.randomUUID();
    const isoStartDate = parsedDate.toISOString();

    db.prepare(
      'INSERT INTO courses (id, title, description, start_date, instructor_id) VALUES (?, ?, ?, ?, ?)'
    ).run(id, String(title).trim(), String(description).trim(), isoStartDate, req.user.userId);

    const course = db
      .prepare(
        `SELECT
          c.id,
          c.title,
          c.description,
          c.start_date AS startDate,
          c.instructor_id AS instructorId,
          u.name AS instructorName,
          c.created_at AS createdAt,
          0 AS enrolledCount
        FROM courses c
        JOIN users u ON c.instructor_id = u.id
        WHERE c.id = ?`
      )
      .get(id);

    return res.status(201).json({ course });
  } catch (err) {
    console.error('createCourse error:', err);
    return res.status(500).json({ error: 'Failed to create course.' });
  }
}

export function getCourseEnrollments(req, res) {
  try {
    const { id } = req.params;

    const course = db
      .prepare('SELECT id, title, instructor_id AS instructorId FROM courses WHERE id = ?')
      .get(id);

    if (!course) {
      return res.status(404).json({ error: 'Course not found.' });
    }

    if (course.instructorId !== req.user.userId) {
      return res.status(403).json({
        error: 'Access denied. You can only view enrollments for your own courses.',
      });
    }

    const students = db
      .prepare(
        `SELECT
          e.id AS enrollmentId,
          u.id AS studentId,
          u.name,
          u.email,
          e.status,
          e.enrolled_at AS enrolledAt
        FROM enrollments e
        JOIN users u ON e.student_id = u.id
        WHERE e.course_id = ?
        ORDER BY datetime(e.enrolled_at) DESC`
      )
      .all(id);

    return res.status(200).json({ courseId: course.id, courseTitle: course.title, students });
  } catch (err) {
    console.error('getCourseEnrollments error:', err);
    return res.status(500).json({ error: 'Failed to fetch course enrollments.' });
  }
}

export function deleteCourse(req, res) {
  try {
    const { id } = req.params;
    const course = db
      .prepare('SELECT id, instructor_id AS instructorId FROM courses WHERE id = ?')
      .get(id);

    if (!course) {
      return res.status(404).json({ error: 'Course not found.' });
    }
    if (course.instructorId !== req.user.userId) {
      return res.status(403).json({ error: 'Access denied. You can only delete your own courses.' });
    }

    db.prepare('DELETE FROM courses WHERE id = ?').run(id);
    return res.status(200).json({ message: 'Course deleted successfully.' });
  } catch (err) {
    console.error('deleteCourse error:', err);
    return res.status(500).json({ error: 'Failed to delete course.' });
  }
}
