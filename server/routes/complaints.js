import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';
import jwt from 'jsonwebtoken';
import db from '../db.js';
import { authenticateToken } from '../middleware/auth.js';
import { classifyText } from '../ai/classifier.js';
import { detectUrgency } from '../ai/urgency.js';
import { detectDuplicates } from '../ai/duplicates.js';
import { calculatePriority, recalculatePriority } from '../ai/priority.js';
import { routeToDepartment } from '../ai/router.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = Router();

// Configure multer for image uploads
const storage = multer.diskStorage({
    destination: path.join(__dirname, '..', '..', 'public', 'uploads'),
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname);
        cb(null, `complaint-${uuidv4()}${ext}`);
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
    fileFilter: (req, file, cb) => {
        const allowed = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
        const ext = path.extname(file.originalname).toLowerCase();
        if (allowed.includes(ext)) {
            cb(null, true);
        } else {
            cb(new Error('Only image files are allowed'));
        }
    }
});

// POST /api/complaints — Create complaint with AI pipeline
router.post('/', authenticateToken, upload.single('image'), (req, res) => {
    try {
        const { description, latitude, longitude } = req.body;

        if (!description || !latitude || !longitude) {
            return res.status(400).json({ error: 'Description, latitude, and longitude are required' });
        }

        const lat = parseFloat(latitude);
        const lng = parseFloat(longitude);

        if (isNaN(lat) || isNaN(lng)) {
            return res.status(400).json({ error: 'Invalid coordinates' });
        }

        const image_url = req.file ? `/uploads/${req.file.filename}` : null;

        // === AI PIPELINE ===

        // 1. Classify text
        const classification = classifyText(description);

        // 2. Urgency detection
        const urgency = detectUrgency(description);

        // 3. Duplicate detection
        const existingComplaints = db.prepare(
            'SELECT id, description, latitude, longitude, status FROM complaints WHERE status != ?'
        ).all('resolved');
        const duplicateCheck = detectDuplicates(
            { description, latitude: lat, longitude: lng },
            existingComplaints
        );

        // 4. Priority calculation
        const priority = calculatePriority(
            classification.category,
            urgency.urgencyScore,
            0, // no upvotes yet
            new Date().toISOString()
        );

        // 5. Department routing
        const routing = routeToDepartment(classification.category);

        // Insert complaint
        const result = db.prepare(`
      INSERT INTO complaints (user_id, image_url, description, latitude, longitude,
        ai_category, ai_confidence, ai_urgency, ai_priority, status, department_id, duplicate_of)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
            req.user.id, image_url, description, lat, lng,
            classification.category, classification.confidence,
            urgency.urgencyScore, priority, 'pending',
            routing.department_id,
            duplicateCheck.isDuplicate ? duplicateCheck.duplicateOf : null
        );

        const complaint = db.prepare('SELECT * FROM complaints WHERE id = ?').get(result.lastInsertRowid);

        res.status(201).json({
            complaint,
            ai: {
                classification,
                urgency,
                priority,
                duplicateCheck,
                routing
            }
        });
    } catch (err) {
        console.error('Create complaint error:', err);
        res.status(500).json({ error: 'Failed to create complaint' });
    }
});

// GET /api/complaints — List with filters and sorting
router.get('/', (req, res) => {
    try {
        const { status, category, sort, page = 1, limit = 20 } = req.query;
        let where = 'WHERE 1=1';
        const params = [];

        if (status) {
            where += ' AND c.status = ?';
            params.push(status);
        }
        if (category) {
            where += ' AND c.ai_category = ?';
            params.push(category);
        }

        let orderBy = 'ORDER BY c.ai_priority DESC';
        if (sort === 'date') orderBy = 'ORDER BY c.created_at DESC';
        else if (sort === 'upvotes') orderBy = 'ORDER BY upvote_count DESC';
        else if (sort === 'priority') orderBy = 'ORDER BY c.ai_priority DESC';

        const offset = (parseInt(page) - 1) * parseInt(limit);

        const complaints = db.prepare(`
      SELECT c.*, d.name as department_name, u.name as user_name,
        (SELECT COUNT(*) FROM upvotes WHERE complaint_id = c.id) as upvote_count
      FROM complaints c
      LEFT JOIN departments d ON c.department_id = d.id
      LEFT JOIN users u ON c.user_id = u.id
      ${where}
      ${orderBy}
      LIMIT ? OFFSET ?
    `).all(...params, parseInt(limit), offset);

        const total = db.prepare(`SELECT COUNT(*) as count FROM complaints c ${where}`).get(...params);

        res.json({
            complaints,
            pagination: {
                total: total.count,
                page: parseInt(page),
                limit: parseInt(limit),
                pages: Math.ceil(total.count / parseInt(limit))
            }
        });
    } catch (err) {
        console.error('List complaints error:', err);
        res.status(500).json({ error: 'Failed to fetch complaints' });
    }
});

// GET /api/complaints/user/me — Citizen's own complaints
router.get('/user/me', authenticateToken, (req, res) => {
    try {
        const complaints = db.prepare(`
      SELECT c.*, d.name as department_name,
        (SELECT COUNT(*) FROM upvotes WHERE complaint_id = c.id) as upvote_count
      FROM complaints c
      LEFT JOIN departments d ON c.department_id = d.id
      WHERE c.user_id = ?
      ORDER BY c.created_at DESC
    `).all(req.user.id);

        res.json({ complaints });
    } catch (err) {
        console.error('User complaints error:', err);
        res.status(500).json({ error: 'Failed to fetch your complaints' });
    }
});

// GET /api/complaints/:id — Single complaint detail
router.get('/:id', (req, res) => {
    try {
        const complaint = db.prepare(`
      SELECT c.*, d.name as department_name, u.name as user_name,
        (SELECT COUNT(*) FROM upvotes WHERE complaint_id = c.id) as upvote_count
      FROM complaints c
      LEFT JOIN departments d ON c.department_id = d.id
      LEFT JOIN users u ON c.user_id = u.id
      WHERE c.id = ?
    `).get(req.params.id);

        if (!complaint) {
            return res.status(404).json({ error: 'Complaint not found' });
        }

        // Get resolution logs
        const resolutions = db.prepare(`
      SELECT rl.*, u.name as admin_name
      FROM resolution_logs rl
      LEFT JOIN users u ON rl.admin_id = u.id
      WHERE rl.complaint_id = ?
      ORDER BY rl.resolved_at DESC
    `).all(req.params.id);

        // Get escalation logs
        const escalations = db.prepare(`
      SELECT * FROM escalation_logs WHERE complaint_id = ? ORDER BY escalated_at DESC
    `).all(req.params.id);

        // Check if current user has upvoted (if authenticated)
        let hasUpvoted = false;
        const authHeader = req.headers['authorization'];
        if (authHeader) {
            try {
                const token = authHeader.split(' ')[1];
                const user = jwt.verify(token, process.env.JWT_SECRET || 'civictrack-secret-key-2026');
                const upvote = db.prepare('SELECT id FROM upvotes WHERE complaint_id = ? AND user_id = ?').get(req.params.id, user.id);
                hasUpvoted = !!upvote;
            } catch (e) { /* not authenticated, that's fine */ }
        }

        res.json({ complaint, resolutions, escalations, hasUpvoted });
    } catch (err) {
        console.error('Get complaint error:', err);
        res.status(500).json({ error: 'Failed to fetch complaint' });
    }
});

// POST /api/complaints/:id/upvote — Toggle upvote
router.post('/:id/upvote', authenticateToken, (req, res) => {
    try {
        const complaint = db.prepare('SELECT * FROM complaints WHERE id = ?').get(req.params.id);
        if (!complaint) {
            return res.status(404).json({ error: 'Complaint not found' });
        }

        const existing = db.prepare('SELECT id FROM upvotes WHERE complaint_id = ? AND user_id = ?')
            .get(req.params.id, req.user.id);

        if (existing) {
            // Remove upvote
            db.prepare('DELETE FROM upvotes WHERE id = ?').run(existing.id);
        } else {
            // Add upvote
            db.prepare('INSERT INTO upvotes (complaint_id, user_id) VALUES (?, ?)')
                .run(req.params.id, req.user.id);
        }

        // Recalculate priority
        const upvoteCount = db.prepare('SELECT COUNT(*) as count FROM upvotes WHERE complaint_id = ?')
            .get(req.params.id).count;
        const newPriority = recalculatePriority(complaint, upvoteCount);

        db.prepare('UPDATE complaints SET ai_priority = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
            .run(newPriority, req.params.id);

        res.json({
            upvoted: !existing,
            upvoteCount,
            newPriority
        });
    } catch (err) {
        console.error('Upvote error:', err);
        res.status(500).json({ error: 'Failed to toggle upvote' });
    }
});

export default router;
