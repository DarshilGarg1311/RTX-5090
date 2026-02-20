// Automatic Department Routing
// Maps AI-predicted category to the correct department

import db from '../db.js';

const CATEGORY_TO_DEPARTMENT = {
    'Pothole / Road Damage': 'roads',
    'Garbage / Waste': 'sanitation',
    'Water Leakage': 'water',
    'Streetlight Damage': 'electricity',
    'Electrical Issue': 'electricity',
    'Park / Green Area': 'parks',
    'General': 'general'
};

/**
 * Route complaint to appropriate department based on AI category
 * @param {string} category - AI predicted category
 * @returns {Object} { department_id, department_name }
 */
export function routeToDepartment(category) {
    const slug = CATEGORY_TO_DEPARTMENT[category] || 'general';

    const department = db.prepare('SELECT id, name FROM departments WHERE slug = ?').get(slug);

    if (!department) {
        // Fallback to General Affairs
        const general = db.prepare('SELECT id, name FROM departments WHERE slug = ?').get('general');
        return { department_id: general.id, department_name: general.name };
    }

    return { department_id: department.id, department_name: department.name };
}
