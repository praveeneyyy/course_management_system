import { Router } from 'express';
import { enrollInCourse, getMyEnrollments } from '../controllers/enrollmentController.js';
import { authenticateJWT, authorizeRole } from '../middleware/auth.js';

const router = Router();

router.use(authenticateJWT);
router.use(authorizeRole('STUDENT'));

router.post('/', enrollInCourse);
router.get('/my', getMyEnrollments);

export default router;
