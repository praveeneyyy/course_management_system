import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import db from './db.js';

export async function seedDatabase() {
  const existingCourses = db.prepare('SELECT COUNT(*) AS count FROM courses').get();
  if (existingCourses.count > 0) {
    return;
  }

  let instructor = db
    .prepare("SELECT id FROM users WHERE role = 'INSTRUCTOR' LIMIT 1")
    .get();

  if (!instructor) {
    const instructorId = crypto.randomUUID();
    const passwordHash = await bcrypt.hash('instructor123', 10);
    db.prepare(
      'INSERT INTO users (id, name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)'
    ).run(instructorId, 'Dr. Elena Vance', 'elena.vance@academy.edu', passwordHash, 'INSTRUCTOR');
    instructor = { id: instructorId };
  }

  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;

  const sampleCourses = [
    {
      title: 'Full-Stack Web Engineering',
      description:
        'Build production-grade REST APIs, relational schemas, and modern React interfaces with end-to-end authentication.',
      startDate: new Date(now + 10 * day).toISOString(),
    },
    {
      title: 'Data Structures & Algorithms',
      description:
        'Master trees, graphs, dynamic programming, and complexity analysis for technical interviews and systems design.',
      startDate: new Date(now + 18 * day).toISOString(),
    },
    {
      title: 'Cloud Architecture & DevOps',
      description:
        'Design resilient cloud deployments using containers, CI/CD pipelines, environment isolation, and observability.',
      startDate: new Date(now + 25 * day).toISOString(),
    },
    {
      title: 'UI/UX Design Systems',
      description:
        'Craft accessible, token-driven component libraries, typography scales, and responsive layouts for web apps.',
      startDate: new Date(now + 32 * day).toISOString(),
    },
    {
      title: 'Applied Machine Learning',
      description:
        'Train, evaluate, and deploy supervised and unsupervised models with Python, scikit-learn, and clean pipelines.',
      startDate: new Date(now + 45 * day).toISOString(),
    },
    {
      title: 'Database Systems & SQL',
      description:
        'Deep dive into indexing, query optimization, ACID transactions, and schema normalization. (Enrollment closed)',
      startDate: new Date(now - 5 * day).toISOString(),
    },
  ];

  const insertCourse = db.prepare(
    'INSERT INTO courses (id, title, description, start_date, instructor_id) VALUES (?, ?, ?, ?, ?)'
  );

  for (const c of sampleCourses) {
    insertCourse.run(crypto.randomUUID(), c.title, c.description, c.startDate, instructor.id);
  }

  console.log(`Seeded ${sampleCourses.length} sample courses.`);
}
