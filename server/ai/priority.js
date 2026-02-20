// Priority Score Calculation
// Priority = (CategoryWeight × 0.3) + (UrgencyScore × 0.3) + (NormalizedUpvotes × 0.2) + (NormalizedTimePending × 0.2)

import { getCategoryWeight } from './classifier.js';

/**
 * Calculate priority score (0-100)
 * @param {string} category - AI predicted category
 * @param {number} urgencyScore - Urgency score 0-100
 * @param {number} upvotes - Number of upvotes
 * @param {string|Date} createdAt - Complaint creation timestamp
 * @returns {number} Priority score 0-100
 */
export function calculatePriority(category, urgencyScore, upvotes = 0, createdAt = null) {
    // Category weight (already 0-100)
    const categoryWeight = getCategoryWeight(category);

    // Urgency score (already 0-100)
    const urgency = Math.min(100, urgencyScore);

    // Normalize upvotes (log scale, cap at 100)
    // 0 upvotes = 0, 1 = 20, 5 = 50, 10 = 67, 50 = 100
    const normalizedUpvotes = upvotes > 0
        ? Math.min(100, Math.round(Math.log10(upvotes + 1) * 59))
        : 0;

    // Normalize time pending (in hours, cap at 168 hours = 7 days)
    let normalizedTime = 0;
    if (createdAt) {
        const created = new Date(createdAt);
        const now = new Date();
        const hoursElapsed = (now - created) / (1000 * 60 * 60);
        normalizedTime = Math.min(100, Math.round((hoursElapsed / 168) * 100));
    }

    // Calculate composite score
    const priority = Math.round(
        (categoryWeight * 0.3) +
        (urgency * 0.3) +
        (normalizedUpvotes * 0.2) +
        (normalizedTime * 0.2)
    );

    return Math.min(100, Math.max(0, priority));
}

/**
 * Recalculate priority for an existing complaint
 */
export function recalculatePriority(complaint, upvoteCount) {
    return calculatePriority(
        complaint.ai_category,
        complaint.ai_urgency,
        upvoteCount,
        complaint.created_at
    );
}
