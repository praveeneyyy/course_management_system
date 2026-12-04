import { Router } from 'express';
import {
  enrollInCourse,
  getMyEnrollments,
  unenrollFromCourse,
} from '../controllers/enrollmentController.js';
import { authenticateJWT, authorizeRole } from '../middleware/auth.js';
import { validateBody, enrollSchema } from '../middleware/validate.js';

const router = Router();

router.use(authenticateJWT);
router.use(authorizeRole('STUDENT'));

router.post('/', validateBody(enrollSchema), enrollInCourse);
router.get('/my', getMyEnrollments);
router.delete('/:courseId', unenrollFromCourse);

export default router;
