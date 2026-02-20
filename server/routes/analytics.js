import { Router } from 'express';
import db from '../db.js';

const router = Router();

// GET /api/analytics/overview — Total, pending, resolved, avg resolution time
router.get('/overview', (req, res) => {
    try {
        const total = db.prepare('SELECT COUNT(*) as count FROM complaints').get().count;
        const pending = db.prepare("SELECT COUNT(*) as count FROM complaints WHERE status = 'pending'").get().count;
        const inProgress = db.prepare("SELECT COUNT(*) as count FROM complaints WHERE status = 'in_progress'").get().count;
        const resolved = db.prepare("SELECT COUNT(*) as count FROM complaints WHERE status = 'resolved'").get().count;

        // Average resolution time (in hours) for resolved complaints
        const avgResolution = db.prepare(`
      SELECT AVG(
        (julianday(rl.resolved_at) - julianday(c.created_at)) * 24
      ) as avg_hours
      FROM resolution_logs rl
      JOIN complaints c ON rl.complaint_id = c.id
      WHERE c.status = 'resolved'
    `).get();

        const avgResolutionHours = avgResolution.avg_hours
            ? Math.round(avgResolution.avg_hours * 10) / 10
            : 0;

        res.json({
            total,
            pending,
            inProgress,
            resolved,
            avgResolutionHours,
            resolutionRate: total > 0 ? Math.round((resolved / total) * 100) : 0
        });
    } catch (err) {
        console.error('Analytics overview error:', err);
        res.status(500).json({ error: 'Failed to fetch analytics' });
    }
});

// GET /api/analytics/by-department — Per department stats
router.get('/by-department', (req, res) => {
    try {
        const stats = db.prepare(`
      SELECT 
        d.id,
        d.name,
        COUNT(c.id) as total,
        SUM(CASE WHEN c.status = 'pending' THEN 1 ELSE 0 END) as pending,
        SUM(CASE WHEN c.status = 'in_progress' THEN 1 ELSE 0 END) as in_progress,
        SUM(CASE WHEN c.status = 'resolved' THEN 1 ELSE 0 END) as resolved,
        ROUND(AVG(c.ai_priority), 1) as avg_priority
      FROM departments d
      LEFT JOIN complaints c ON d.id = c.department_id
      GROUP BY d.id, d.name
      ORDER BY total DESC
    `).all();

        res.json({ departments: stats });
    } catch (err) {
        console.error('Department analytics error:', err);
        res.status(500).json({ error: 'Failed to fetch department analytics' });
    }
});

// GET /api/analytics/heatmap — Complaint locations with priority
router.get('/heatmap', (req, res) => {
    try {
        const points = db.prepare(`
      SELECT id, latitude, longitude, ai_priority, ai_category, status
      FROM complaints
    `).all();

        res.json({ points });
    } catch (err) {
        console.error('Heatmap error:', err);
        res.status(500).json({ error: 'Failed to fetch heatmap data' });
    }
});

// GET /api/analytics/trends — Complaints over time
router.get('/trends', (req, res) => {
    try {
        const daily = db.prepare(`
      SELECT 
        DATE(created_at) as date,
        COUNT(*) as count,
        SUM(CASE WHEN status = 'resolved' THEN 1 ELSE 0 END) as resolved
      FROM complaints
      GROUP BY DATE(created_at)
      ORDER BY date DESC
      LIMIT 30
    `).all();

        const byCategory = db.prepare(`
      SELECT 
        ai_category as category,
        COUNT(*) as count
      FROM complaints
      GROUP BY ai_category
      ORDER BY count DESC
    `).all();

        res.json({ daily: daily.reverse(), byCategory });
    } catch (err) {
        console.error('Trends error:', err);
        res.status(500).json({ error: 'Failed to fetch trends' });
    }
});

export default router;
