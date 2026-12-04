import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(100),
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.').max(128),
  role: z.enum(['STUDENT', 'INSTRUCTOR'], {
    errorMap: () => ({ message: 'Role must be STUDENT or INSTRUCTOR.' }),
  }),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
});

export const createCourseSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters.').max(150),
  description: z.string().trim().min(5, 'Description must be at least 5 characters.').max(1000),
  startDate: z.string().refine((val) => !Number.isNaN(new Date(val).getTime()), {
    message: 'Invalid startDate format. Provide a valid ISO date.',
  }),
});

export const enrollSchema = z.object({
  courseId: z.string().uuid('Invalid courseId format.'),
});

export function validateBody(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const firstError = result.error.issues[0]?.message || 'Invalid request payload.';
      return res.status(400).json({ error: firstError });
    }
    req.body = result.data;
    return next();
  };
}
