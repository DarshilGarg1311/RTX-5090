// AI Image & Text Classifier
// Maps descriptions and image filenames to civic categories

const CATEGORY_KEYWORDS = {
    'Pothole / Road Damage': [
        'pothole', 'road', 'crack', 'pavement', 'asphalt', 'tar', 'highway',
        'bridge', 'footpath', 'manhole', 'speed breaker', 'bump', 'ditch',
        'crater', 'sinkhole', 'road damage', 'broken road', 'uneven'
    ],
    'Garbage / Waste': [
        'garbage', 'trash', 'waste', 'rubbish', 'dump', 'littering', 'dustbin',
        'bin', 'refuse', 'debris', 'litter', 'filth', 'dirty', 'stink',
        'smell', 'heap', 'pile', 'overflow', 'stinking'
    ],
    'Water Leakage': [
        'water', 'leak', 'leakage', 'pipe', 'pipeline', 'burst', 'flooding',
        'flood', 'puddle', 'drainage', 'drain', 'sewage', 'sewer', 'clog',
        'overflow', 'waterlogging', 'stagnant', 'supply', 'tap', 'borewell'
    ],
    'Streetlight Damage': [
        'streetlight', 'street light', 'light', 'lamp', 'bulb', 'pole',
        'dark', 'no light', 'broken light', 'flickering', 'dim', 'faulty light',
        'night', 'illumination', 'lighting'
    ],
    'Electrical Issue': [
        'electric', 'electrical', 'power', 'wire', 'cable', 'transformer',
        'outage', 'blackout', 'short circuit', 'spark', 'voltage',
        'current', 'shock', 'electrocution', 'power cut', 'line'
    ],
    'Park / Green Area': [
        'park', 'garden', 'tree', 'grass', 'playground', 'bench', 'green',
        'plant', 'overgrown', 'trimming', 'fallen tree', 'branch', 'fence'
    ]
};

const CATEGORY_WEIGHTS = {
    'Pothole / Road Damage': 75,
    'Garbage / Waste': 65,
    'Water Leakage': 85,
    'Streetlight Damage': 60,
    'Electrical Issue': 90,
    'Park / Green Area': 50,
    'General': 40
};

/**
 * Classify complaint based on description text
 * Uses keyword matching with scoring
 */
export function classifyText(description) {
    const text = description.toLowerCase();
    const scores = {};

    for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
        let score = 0;
        let matchedKeywords = [];
        for (const keyword of keywords) {
            if (text.includes(keyword)) {
                score += keyword.split(' ').length; // Multi-word matches score higher
                matchedKeywords.push(keyword);
            }
        }
        if (score > 0) {
            scores[category] = { score, matchedKeywords };
        }
    }

    // Find best match
    const entries = Object.entries(scores);
    if (entries.length === 0) {
        return { category: 'General', confidence: 30, matchedKeywords: [] };
    }

    entries.sort((a, b) => b[1].score - a[1].score);
    const best = entries[0];
    const totalScore = entries.reduce((sum, e) => sum + e[1].score, 0);
    const confidence = Math.min(95, Math.round((best[1].score / totalScore) * 80 + 20));

    return {
        category: best[0],
        confidence,
        matchedKeywords: best[1].matchedKeywords
    };
}

/**
 * Get category weight for priority calculation
 */
export function getCategoryWeight(category) {
    return CATEGORY_WEIGHTS[category] || CATEGORY_WEIGHTS['General'];
}

export { CATEGORY_KEYWORDS, CATEGORY_WEIGHTS };
