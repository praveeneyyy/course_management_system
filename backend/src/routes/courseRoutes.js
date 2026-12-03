import { Router } from 'express';
import {
  getAllCourses,
  getInstructorCourses,
  createCourse,
  getCourseEnrollments,
} from '../controllers/courseController.js';
import { authenticateJWT, authorizeRole } from '../middleware/auth.js';

const router = Router();

router.use(authenticateJWT);

router.get('/', authorizeRole('STUDENT', 'INSTRUCTOR'), getAllCourses);
router.get('/instructor', authorizeRole('INSTRUCTOR'), getInstructorCourses);
router.post('/', authorizeRole('INSTRUCTOR'), createCourse);
router.get('/:id/enrollments', authorizeRole('INSTRUCTOR'), getCourseEnrollments);

export default router;
