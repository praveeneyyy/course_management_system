import { Router } from 'express';
import {
  register,
  login,
  getMe,
  getAllStudents,
  changeStudentPassword,
} from '../controllers/authController.js';
import { authenticateJWT, authorizeRole } from '../middleware/auth.js';
import { validateBody, registerSchema, loginSchema } from '../middleware/validate.js';

const router = Router();

router.post('/register', validateBody(registerSchema), register);
router.post('/login', validateBody(loginSchema), login);
router.get('/me', authenticateJWT, getMe);
router.get('/students', authenticateJWT, authorizeRole('INSTRUCTOR'), getAllStudents);
router.patch(
  '/students/:id/password',
  authenticateJWT,
  authorizeRole('INSTRUCTOR'),
  changeStudentPassword
);

export default router;
