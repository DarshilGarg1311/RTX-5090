import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

// Import database (initializes schema on import)
import './db.js';

// Import routes
import authRoutes from './routes/auth.js';
import complaintRoutes from './routes/complaints.js';
import adminRoutes from './routes/admin.js';
import analyticsRoutes from './routes/analytics.js';

// Import AI modules for escalation
import db from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files
const uploadsDir = path.join(__dirname, '..', 'public', 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use('/uploads', express.static(uploadsDir));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/analytics', analyticsRoutes);

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// === ESCALATION LOGIC ===
// Auto-escalate complaints unresolved for 7+ days
function runEscalation() {
    try {
        const staleComplaints = db.prepare(`
      SELECT id, ai_priority, created_at
      FROM complaints
      WHERE status = 'pending'
      AND created_at <= datetime('now', '-7 days')
      AND id NOT IN (SELECT complaint_id FROM escalation_logs)
    `).all();

        for (const complaint of staleComplaints) {
            // Insert escalation log
            db.prepare(`
        INSERT INTO escalation_logs (complaint_id, reason)
        VALUES (?, ?)
      `).run(complaint.id, 'Auto-escalated: Unresolved for 7+ days');

            // Bump priority by 20 points
            const newPriority = Math.min(100, complaint.ai_priority + 20);
            db.prepare('UPDATE complaints SET ai_priority = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
                .run(newPriority, complaint.id);
        }

        if (staleComplaints.length > 0) {
            console.log(`⚡ Escalated ${staleComplaints.length} stale complaints`);
        }
    } catch (err) {
        console.error('Escalation error:', err);
    }
}

// Run escalation check every hour
setInterval(runEscalation, 60 * 60 * 1000);
// Also run once on startup
setTimeout(runEscalation, 5000);

// Start server
app.listen(PORT, () => {
    console.log(`\n🚀 CivicTrack API Server running on http://localhost:${PORT}`);
    console.log(`📁 Database: civictrack.db`);
    console.log(`📤 Uploads: ${uploadsDir}`);
    console.log(`⏰ Escalation checker active (hourly)\n`);
});

export default app;
