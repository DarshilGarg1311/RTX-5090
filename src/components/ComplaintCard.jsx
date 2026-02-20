import { HandThumbUpIcon } from '@heroicons/react/24/outline';
import { HandThumbUpIcon as HandThumbUpSolid } from '@heroicons/react/24/solid';
import StatusBadge from './StatusBadge';
import PriorityBadge from './PriorityBadge';

export default function ComplaintCard({ complaint, onUpvote, hasUpvoted, onClick }) {
    const categoryIcons = {
        'Pothole / Road Damage': '🕳️',
        'Garbage / Waste': '🗑️',
        'Water Leakage': '💧',
        'Streetlight Damage': '💡',
        'Electrical Issue': '⚡',
        'Park / Green Area': '🌳',
        'General': '📋'
    };

    return (
        <div className="glass-card animate-fade-in" onClick={onClick}
            style={{ cursor: onClick ? 'pointer' : 'default', overflow: 'hidden' }}>
            {/* Image */}
            {complaint.image_url && (
                <div style={{
                    height: 180, overflow: 'hidden',
                    borderBottom: '1px solid var(--border)'
                }}>
                    <img src={complaint.image_url} alt={complaint.ai_category}
                        style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.3s' }}
                        onMouseOver={(e) => e.target.style.transform = 'scale(1.05)'}
                        onMouseOut={(e) => e.target.style.transform = 'scale(1)'}
                    />
                </div>
            )}

            {/* Content */}
            <div style={{ padding: '16px' }}>
                {/* Category + Priority Row */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                    <span style={{
                        fontSize: '0.8rem', fontWeight: 600,
                        padding: '4px 10px', borderRadius: 6,
                        background: 'rgba(37, 99, 235, 0.15)', color: 'var(--primary-light)',
                        display: 'flex', alignItems: 'center', gap: '4px'
                    }}>
                        {categoryIcons[complaint.ai_category] || '📋'} {complaint.ai_category}
                    </span>
                    <PriorityBadge score={complaint.ai_priority} />
                </div>

                {/* Description */}
                <p style={{
                    fontSize: '0.9rem', color: 'var(--text-secondary)',
                    lineHeight: 1.5, marginBottom: 12,
                    display: '-webkit-box', WebkitLineClamp: 3,
                    WebkitBoxOrient: 'vertical', overflow: 'hidden'
                }}>
                    {complaint.description}
                </p>

                {/* Status + Meta Row */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                    <StatusBadge status={complaint.status} />
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {complaint.department_name || 'Unassigned'}
                    </span>
                </div>

                {/* Footer: User + Upvote */}
                <div style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    paddingTop: 10, borderTop: '1px solid var(--border)'
                }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {complaint.user_name || 'Anonymous'} · {new Date(complaint.created_at).toLocaleDateString()}
                    </span>
                    <button
                        onClick={(e) => { e.stopPropagation(); onUpvote && onUpvote(complaint.id); }}
                        style={{
                            display: 'flex', alignItems: 'center', gap: '4px',
                            background: hasUpvoted ? 'rgba(37, 99, 235, 0.2)' : 'transparent',
                            border: `1px solid ${hasUpvoted ? 'var(--primary)' : 'var(--border)'}`,
                            borderRadius: 8, padding: '4px 10px', cursor: 'pointer',
                            color: hasUpvoted ? 'var(--primary-light)' : 'var(--text-muted)',
                            fontSize: '0.85rem', fontWeight: 500, transition: 'all 0.2s'
                        }}
                    >
                        {hasUpvoted ?
                            <HandThumbUpSolid style={{ width: 16, height: 16 }} /> :
                            <HandThumbUpIcon style={{ width: 16, height: 16 }} />
                        }
                        {complaint.upvote_count || 0}
                    </button>
                </div>
            </div>
        </div>
    );
}
