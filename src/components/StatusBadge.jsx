export default function StatusBadge({ status }) {
    const config = {
        pending: { label: 'Pending', bg: 'rgba(245, 158, 11, 0.15)', color: '#fbbf24', border: 'rgba(245, 158, 11, 0.3)' },
        in_progress: { label: 'In Progress', bg: 'rgba(59, 130, 246, 0.15)', color: '#60a5fa', border: 'rgba(59, 130, 246, 0.3)' },
        resolved: { label: 'Resolved', bg: 'rgba(16, 185, 129, 0.15)', color: '#6ee7b7', border: 'rgba(16, 185, 129, 0.3)' },
    };

    const c = config[status] || config.pending;

    return (
        <span style={{
            fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase',
            padding: '4px 10px', borderRadius: 20,
            background: c.bg, color: c.color,
            border: `1px solid ${c.border}`,
            letterSpacing: '0.05em'
        }}>
            {c.label}
        </span>
    );
}
