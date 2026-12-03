import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import db from '../config/db.js';

const VALID_ROLES = ['STUDENT', 'INSTRUCTOR'];

function signToken(user) {
  return jwt.sign(
    { userId: user.id, email: user.email, role: user.role, name: user.name },
    process.env.JWT_SECRET,
    { expiresIn: '24h' }
  );
}

export async function register(req, res) {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ error: 'Name, email, password, and role are required.' });
    }

    const normalizedRole = String(role).toUpperCase();
    if (!VALID_ROLES.includes(normalizedRole)) {
      return res.status(400).json({ error: 'Role must be either STUDENT or INSTRUCTOR.' });
    }

    if (String(password).length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail);
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const id = crypto.randomUUID();
    const passwordHash = await bcrypt.hash(password, 10);

    db.prepare(
      'INSERT INTO users (id, name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)'
    ).run(id, String(name).trim(), normalizedEmail, passwordHash, normalizedRole);

    const user = { id, name: String(name).trim(), email: normalizedEmail, role: normalizedRole };
    const token = signToken(user);

    return res.status(201).json({ user, token });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ error: 'Failed to register user.' });
  }
}

export async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const userRow = db
      .prepare('SELECT id, name, email, password_hash, role FROM users WHERE email = ?')
      .get(normalizedEmail);

    if (!userRow) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const isValid = await bcrypt.compare(password, userRow.password_hash);
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const user = {
      id: userRow.id,
      name: userRow.name,
      email: userRow.email,
      role: userRow.role,
    };
    const token = signToken(user);

    return res.status(200).json({ user, token });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Failed to log in.' });
  }
}

export function getMe(req, res) {
  return res.status(200).json({
    user: {
      id: req.user.userId,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
    },
  });
}

export function getAllStudents(req, res) {
  try {
    const students = db
      .prepare(
        `SELECT id, name, email, role, created_at AS createdAt
         FROM users
         WHERE role = 'STUDENT'
         ORDER BY datetime(created_at) DESC`
      )
      .all();

    return res.status(200).json({ students });
  } catch (err) {
    console.error('getAllStudents error:', err);
    return res.status(500).json({ error: 'Failed to fetch students.' });
  }
}

export async function changeStudentPassword(req, res) {
  try {
    const { id } = req.params;
    const { newPassword } = req.body;

    if (!newPassword || String(newPassword).length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters long.' });
    }

    const student = db
      .prepare("SELECT id, role FROM users WHERE id = ? AND role = 'STUDENT'")
      .get(id);

    if (!student) {
      return res.status(404).json({ error: 'Student not found.' });
    }

    const passwordHash = await bcrypt.hash(String(newPassword), 10);
    db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(passwordHash, id);

    return res.status(200).json({ message: 'Student password updated successfully.' });
  } catch (err) {
    console.error('changeStudentPassword error:', err);
    return res.status(500).json({ error: 'Failed to update student password.' });
  }
}
