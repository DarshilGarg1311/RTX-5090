// Duplicate Detection
// Uses Haversine distance for location + Jaccard similarity for text

/**
 * Calculate Haversine distance between two coordinates in meters
 */
function haversineDistance(lat1, lon1, lat2, lon2) {
    const R = 6371000; // Earth's radius in meters
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

/**
 * Tokenize text into word set (lowercased, no stopwords)
 */
function tokenize(text) {
    const stopwords = new Set([
        'the', 'a', 'an', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
        'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'shall',
        'should', 'may', 'might', 'can', 'could', 'must', 'in', 'on', 'at',
        'to', 'for', 'of', 'with', 'by', 'from', 'it', 'this', 'that', 'and',
        'or', 'but', 'not', 'no', 'nor', 'so', 'yet', 'just', 'also', 'very',
        'too', 'than', 'then', 'there', 'here', 'i', 'me', 'my', 'we', 'our',
        'you', 'your', 'he', 'she', 'they', 'them', 'its', 'his', 'her', 'their'
    ]);

    return new Set(
        text.toLowerCase()
            .replace(/[^a-z0-9\s]/g, '')
            .split(/\s+/)
            .filter(w => w.length > 2 && !stopwords.has(w))
    );
}

/**
 * Calculate Jaccard similarity between two word sets
 */
function jaccardSimilarity(setA, setB) {
    const intersection = new Set([...setA].filter(x => setB.has(x)));
    const union = new Set([...setA, ...setB]);
    if (union.size === 0) return 0;
    return intersection.size / union.size;
}

/**
 * Check for duplicate complaints
 * @param {Object} newComplaint - { description, latitude, longitude }
 * @param {Array} existingComplaints - array of existing complaint objects
 * @param {number} radiusMeters - location threshold (default 20m)
 * @param {number} textThreshold - text similarity threshold (default 0.4)
 * @returns {Object} { isDuplicate, duplicateOf, similarity, distance }
 */
export function detectDuplicates(newComplaint, existingComplaints, radiusMeters = 20, textThreshold = 0.4) {
    const newTokens = tokenize(newComplaint.description);
    let bestMatch = null;
    let bestScore = 0;

    for (const existing of existingComplaints) {
        // Skip resolved complaints
        if (existing.status === 'resolved') continue;

        // Check location proximity
        const distance = haversineDistance(
            newComplaint.latitude, newComplaint.longitude,
            existing.latitude, existing.longitude
        );

        const isNearby = distance <= radiusMeters;

        // Check text similarity
        const existingTokens = tokenize(existing.description);
        const textSimilarity = jaccardSimilarity(newTokens, existingTokens);
        const isTextSimilar = textSimilarity >= textThreshold;

        // Combined score: both location AND text must match for a strong duplicate
        let combinedScore = 0;
        if (isNearby && isTextSimilar) {
            combinedScore = 0.6 * textSimilarity + 0.4 * (1 - distance / radiusMeters);
        } else if (isNearby) {
            combinedScore = 0.3 * (1 - distance / radiusMeters);
        } else if (isTextSimilar) {
            combinedScore = 0.3 * textSimilarity;
        }

        if (combinedScore > bestScore) {
            bestScore = combinedScore;
            bestMatch = {
                isDuplicate: isNearby && isTextSimilar,
                duplicateOf: existing.id,
                similarity: Math.round(combinedScore * 100),
                distance: Math.round(distance),
                textSimilarity: Math.round(textSimilarity * 100)
            };
        }
    }

    return bestMatch || { isDuplicate: false, duplicateOf: null, similarity: 0, distance: null, textSimilarity: 0 };
}
