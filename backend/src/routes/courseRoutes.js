import { Router } from 'express';
import {
  getAllCourses,
  getInstructorCourses,
  createCourse,
  getCourseEnrollments,
  deleteCourse,
} from '../controllers/courseController.js';
import { authenticateJWT, authorizeRole } from '../middleware/auth.js';
import { validateBody, createCourseSchema } from '../middleware/validate.js';

const router = Router();

router.use(authenticateJWT);

router.get('/', authorizeRole('STUDENT', 'INSTRUCTOR'), getAllCourses);
router.get('/instructor', authorizeRole('INSTRUCTOR'), getInstructorCourses);
router.post('/', authorizeRole('INSTRUCTOR'), validateBody(createCourseSchema), createCourse);
router.get('/:id/enrollments', authorizeRole('INSTRUCTOR'), getCourseEnrollments);
router.delete('/:id', authorizeRole('INSTRUCTOR'), deleteCourse);

export default router;
