import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, '..', 'civictrack.db');
const db = new Database(dbPath);

// Enable WAL mode for better performance
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS departments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    slug TEXT NOT NULL UNIQUE,
    category_keywords TEXT NOT NULL DEFAULT '[]'
  );

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'citizen' CHECK(role IN ('citizen', 'admin', 'superadmin')),
    department_id INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (department_id) REFERENCES departments(id)
  );

  CREATE TABLE IF NOT EXISTS complaints (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    image_url TEXT,
    description TEXT NOT NULL,
    latitude REAL NOT NULL,
    longitude REAL NOT NULL,
    ai_category TEXT,
    ai_confidence REAL DEFAULT 0,
    ai_urgency REAL DEFAULT 0,
    ai_priority REAL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'in_progress', 'resolved')),
    department_id INTEGER,
    duplicate_of INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (department_id) REFERENCES departments(id),
    FOREIGN KEY (duplicate_of) REFERENCES complaints(id)
  );

  CREATE TABLE IF NOT EXISTS upvotes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    complaint_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (complaint_id) REFERENCES complaints(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id),
    UNIQUE(complaint_id, user_id)
  );

  CREATE TABLE IF NOT EXISTS resolution_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    complaint_id INTEGER NOT NULL,
    admin_id INTEGER NOT NULL,
    note TEXT,
    proof_image_url TEXT,
    resolved_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (complaint_id) REFERENCES complaints(id) ON DELETE CASCADE,
    FOREIGN KEY (admin_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS escalation_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    complaint_id INTEGER NOT NULL,
    escalated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    reason TEXT,
    FOREIGN KEY (complaint_id) REFERENCES complaints(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_complaints_status ON complaints(status);
  CREATE INDEX IF NOT EXISTS idx_complaints_department ON complaints(department_id);
  CREATE INDEX IF NOT EXISTS idx_complaints_user ON complaints(user_id);
  CREATE INDEX IF NOT EXISTS idx_complaints_priority ON complaints(ai_priority DESC);
  CREATE INDEX IF NOT EXISTS idx_upvotes_complaint ON upvotes(complaint_id);
`);

// Seed departments if empty
const deptCount = db.prepare('SELECT COUNT(*) as count FROM departments').get();
if (deptCount.count === 0) {
  const insertDept = db.prepare('INSERT INTO departments (name, slug, category_keywords) VALUES (?, ?, ?)');
  const departments = [
    ['Roads & Infrastructure', 'roads', JSON.stringify(['pothole', 'road', 'crack', 'pavement', 'bridge', 'footpath', 'manhole', 'speed breaker'])],
    ['Sanitation', 'sanitation', JSON.stringify(['garbage', 'trash', 'waste', 'rubbish', 'dump', 'littering', 'dustbin', 'sewage', 'drain'])],
    ['Water Supply', 'water', JSON.stringify(['water', 'leak', 'leakage', 'pipe', 'pipeline', 'supply', 'tap', 'flood', 'puddle', 'drainage'])],
    ['Electricity', 'electricity', JSON.stringify(['electric', 'streetlight', 'light', 'power', 'wire', 'cable', 'transformer', 'pole', 'outage'])],
    ['Parks & Gardens', 'parks', JSON.stringify(['park', 'garden', 'tree', 'grass', 'playground', 'bench', 'green', 'plant'])],
    ['General Affairs', 'general', JSON.stringify(['other', 'general', 'misc', 'complaint'])]
  ];

  const insertMany = db.transaction(() => {
    for (const dept of departments) {
      insertDept.run(...dept);
    }
  });
  insertMany();
  console.log('✅ Seeded 6 departments');
}

export default db;
