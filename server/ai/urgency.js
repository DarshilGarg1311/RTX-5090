// NLP-based Urgency Detection
// Scans text for emergency keywords and assigns urgency score

const URGENCY_KEYWORDS = {
    critical: {
        weight: 30,
        words: [
            'accident', 'collapse', 'collapsed', 'fire', 'electrocution',
            'flood', 'flooding', 'injuries', 'injury', 'death', 'fatal',
            'drowning', 'explosion', 'gas leak', 'sinkhole', 'cave in',
            'life threatening', 'life-threatening', 'casualties', 'trapped'
        ]
    },
    high: {
        weight: 20,
        words: [
            'dangerous', 'hazardous', 'urgent', 'urgently', 'emergency',
            'severe', 'blocked', 'blocking', 'impassable', 'risk',
            'immediate', 'critical', 'serious', 'major', 'massive',
            'toxic', 'contaminated', 'exposed', 'live wire', 'children'
        ]
    },
    medium: {
        weight: 10,
        words: [
            'broken', 'damaged', 'overflowing', 'leaking', 'fallen',
            'cracked', 'unsafe', 'stuck', 'pending', 'delay',
            'disruption', 'inconvenience', 'problem', 'issue', 'complaint',
            'needs repair', 'fix', 'attention', 'weeks', 'months'
        ]
    },
    low: {
        weight: 5,
        words: [
            'minor', 'small', 'slight', 'cosmetic', 'request',
            'suggestion', 'improvement', 'maintenance', 'schedule'
        ]
    }
};

// Amplifier phrases that increase urgency
const AMPLIFIERS = [
    { phrase: 'please help', multiplier: 1.3 },
    { phrase: 'very urgent', multiplier: 1.5 },
    { phrase: 'no one is responding', multiplier: 1.2 },
    { phrase: 'since long', multiplier: 1.2 },
    { phrase: 'multiple times', multiplier: 1.2 },
    { phrase: 'many days', multiplier: 1.2 },
    { phrase: 'children playing', multiplier: 1.4 },
    { phrase: 'elderly', multiplier: 1.3 },
    { phrase: 'school nearby', multiplier: 1.3 },
    { phrase: 'hospital', multiplier: 1.4 },
    { phrase: 'accident prone', multiplier: 1.5 },
];

/**
 * Detect urgency from complaint description
 * Returns score 0-100
 */
export function detectUrgency(description) {
    const text = description.toLowerCase();
    let totalScore = 0;
    let matchedWords = [];
    let highestLevel = 'low';

    for (const [level, { weight, words }] of Object.entries(URGENCY_KEYWORDS)) {
        for (const word of words) {
            if (text.includes(word)) {
                totalScore += weight;
                matchedWords.push({ word, level, weight });
                if (URGENCY_KEYWORDS[level].weight > URGENCY_KEYWORDS[highestLevel]?.weight) {
                    highestLevel = level;
                }
            }
        }
    }

    // Apply amplifier multipliers
    let multiplier = 1.0;
    for (const amp of AMPLIFIERS) {
        if (text.includes(amp.phrase)) {
            multiplier = Math.max(multiplier, amp.multiplier);
        }
    }

    totalScore = Math.round(totalScore * multiplier);

    // Normalize to 0-100
    const urgencyScore = Math.min(100, totalScore);

    // Determine level label
    let level = 'low';
    if (urgencyScore >= 60) level = 'critical';
    else if (urgencyScore >= 40) level = 'high';
    else if (urgencyScore >= 20) level = 'medium';

    return {
        urgencyScore,
        level,
        matchedWords,
        amplifierApplied: multiplier > 1.0
    };
}
