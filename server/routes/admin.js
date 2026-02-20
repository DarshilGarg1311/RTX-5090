import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';
import db from '../db.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = Router();

// Configure multer for proof images
const storage = multer.diskStorage({
    destination: path.join(__dirname, '..', '..', 'public', 'uploads'),
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname);
        cb(null, `proof-${uuidv4()}${ext}`);
    }
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

// GET /api/admin/complaints — Department's assigned complaints sorted by priority
router.get('/complaints', authenticateToken, requireRole('admin', 'superadmin'), (req, res) => {
    try {
        const { status, page = 1, limit = 50 } = req.query;
        let where = 'WHERE 1=1';
        const params = [];

        // Admin sees only their department's complaints, superadmin sees all
        if (req.user.role === 'admin') {
            where += ' AND c.department_id = ?';
            params.push(req.user.department_id);
        }

        if (status) {
            where += ' AND c.status = ?';
            params.push(status);
        }

        const offset = (parseInt(page) - 1) * parseInt(limit);

        const complaints = db.prepare(`
      SELECT c.*, d.name as department_name, u.name as user_name,
        (SELECT COUNT(*) FROM upvotes WHERE complaint_id = c.id) as upvote_count
      FROM complaints c
      LEFT JOIN departments d ON c.department_id = d.id
      LEFT JOIN users u ON c.user_id = u.id
      ${where}
      ORDER BY c.ai_priority DESC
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
        console.error('Admin complaints error:', err);
        res.status(500).json({ error: 'Failed to fetch complaints' });
    }
});

// PUT /api/admin/complaints/:id/status — Update status
router.put('/complaints/:id/status', authenticateToken, requireRole('admin', 'superadmin'), (req, res) => {
    try {
        const { status } = req.body;
        const validStatuses = ['pending', 'in_progress', 'resolved'];

        if (!validStatuses.includes(status)) {
            return res.status(400).json({ error: 'Invalid status. Must be: pending, in_progress, or resolved' });
        }

        const complaint = db.prepare('SELECT * FROM complaints WHERE id = ?').get(req.params.id);
        if (!complaint) {
            return res.status(404).json({ error: 'Complaint not found' });
        }

        // Verify admin has access to this complaint's department
        if (req.user.role === 'admin' && complaint.department_id !== req.user.department_id) {
            return res.status(403).json({ error: 'You can only update complaints assigned to your department' });
        }

        db.prepare('UPDATE complaints SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
            .run(status, req.params.id);

        const updated = db.prepare('SELECT * FROM complaints WHERE id = ?').get(req.params.id);
        res.json({ complaint: updated });
    } catch (err) {
        console.error('Status update error:', err);
        res.status(500).json({ error: 'Failed to update status' });
    }
});

// POST /api/admin/complaints/:id/resolve — Add resolution note + proof
router.post('/complaints/:id/resolve', authenticateToken, requireRole('admin', 'superadmin'), upload.single('proof_image'), (req, res) => {
    try {
        const { note } = req.body;
        const complaint = db.prepare('SELECT * FROM complaints WHERE id = ?').get(req.params.id);

        if (!complaint) {
            return res.status(404).json({ error: 'Complaint not found' });
        }

        if (req.user.role === 'admin' && complaint.department_id !== req.user.department_id) {
            return res.status(403).json({ error: 'You can only resolve complaints assigned to your department' });
        }

        const proof_image_url = req.file ? `/uploads/${req.file.filename}` : null;

        // Insert resolution log
        db.prepare(`
      INSERT INTO resolution_logs (complaint_id, admin_id, note, proof_image_url)
      VALUES (?, ?, ?, ?)
    `).run(req.params.id, req.user.id, note || '', proof_image_url);

        // Update complaint status to resolved
        db.prepare('UPDATE complaints SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
            .run('resolved', req.params.id);

        const updated = db.prepare(`
      SELECT c.*, d.name as department_name
      FROM complaints c
      LEFT JOIN departments d ON c.department_id = d.id
      WHERE c.id = ?
    `).get(req.params.id);

        const resolution = db.prepare(`
      SELECT rl.*, u.name as admin_name
      FROM resolution_logs rl
      LEFT JOIN users u ON rl.admin_id = u.id
      WHERE rl.complaint_id = ?
      ORDER BY rl.resolved_at DESC
      LIMIT 1
    `).get(req.params.id);

        res.json({ complaint: updated, resolution });
    } catch (err) {
        console.error('Resolve error:', err);
        res.status(500).json({ error: 'Failed to resolve complaint' });
    }
});

export default router;
