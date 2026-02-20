import { Router } from 'express';
import bcrypt from 'bcryptjs';
import db from '../db.js';
import { generateToken, authenticateToken } from '../middleware/auth.js';

const router = Router();

// POST /api/auth/register
router.post('/register', (req, res) => {
    try {
        const { name, email, password, role, department_id } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ error: 'Name, email, and password are required' });
        }

        const validRoles = ['citizen', 'admin', 'superadmin'];
        const userRole = validRoles.includes(role) ? role : 'citizen';

        if (userRole === 'admin' && !department_id) {
            return res.status(400).json({ error: 'Department is required for admin role' });
        }

        // Check if email exists
        const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
        if (existing) {
            return res.status(409).json({ error: 'Email already registered' });
        }

        const password_hash = bcrypt.hashSync(password, 10);

        const result = db.prepare(
            'INSERT INTO users (name, email, password_hash, role, department_id) VALUES (?, ?, ?, ?, ?)'
        ).run(name, email, password_hash, userRole, department_id || null);

        const user = db.prepare('SELECT id, name, email, role, department_id, created_at FROM users WHERE id = ?').get(result.lastInsertRowid);
        const token = generateToken(user);

        res.status(201).json({ user, token });
    } catch (err) {
        console.error('Register error:', err);
        res.status(500).json({ error: 'Registration failed' });
    }
});

// POST /api/auth/login
router.post('/login', (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required' });
        }

        const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const valid = bcrypt.compareSync(password, user.password_hash);
        if (!valid) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const { password_hash, ...safeUser } = user;
        const token = generateToken(safeUser);

        res.json({ user: safeUser, token });
    } catch (err) {
        console.error('Login error:', err);
        res.status(500).json({ error: 'Login failed' });
    }
});

// GET /api/auth/me
router.get('/me', authenticateToken, (req, res) => {
    try {
        const user = db.prepare('SELECT id, name, email, role, department_id, created_at FROM users WHERE id = ?').get(req.user.id);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        res.json({ user });
    } catch (err) {
        console.error('Me error:', err);
        res.status(500).json({ error: 'Failed to fetch user' });
    }
});

// GET /api/auth/departments — public: list departments for registration
router.get('/departments', (req, res) => {
    try {
        const departments = db.prepare('SELECT id, name, slug FROM departments').all();
        res.json({ departments });
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch departments' });
    }
});

export default router;
