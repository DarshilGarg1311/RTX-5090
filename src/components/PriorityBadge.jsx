export default function PriorityBadge({ score }) {
    let bg, color, border, label;

    if (score >= 67) {
        bg = 'rgba(239, 68, 68, 0.15)';
        color = '#fca5a5';
        border = 'rgba(239, 68, 68, 0.3)';
        label = 'High';
    } else if (score >= 34) {
        bg = 'rgba(245, 158, 11, 0.15)';
        color = '#fbbf24';
        border = 'rgba(245, 158, 11, 0.3)';
        label = 'Medium';
    } else {
        bg = 'rgba(16, 185, 129, 0.15)';
        color = '#6ee7b7';
        border = 'rgba(16, 185, 129, 0.3)';
        label = 'Low';
    }

    return (
        <span style={{
            fontSize: '0.75rem', fontWeight: 700,
            padding: '4px 10px', borderRadius: 20,
            background: bg, color, border: `1px solid ${border}`,
            display: 'inline-flex', alignItems: 'center', gap: '4px'
        }}>
            <span style={{
                width: 6, height: 6, borderRadius: '50%',
                background: color, display: 'inline-block'
            }} />
            {score} · {label}
        </span>
    );
}
