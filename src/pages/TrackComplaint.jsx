import { useState, useEffect } from 'react';
import { complaintsAPI } from '../services/api';
import Loader from '../components/Loader';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import { ClipboardDocumentListIcon, CheckCircleIcon, ClockIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';

export default function TrackComplaint() {
    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        complaintsAPI.getMyComplaints()
            .then(res => setComplaints(res.data.complaints))
            .catch(() => { })
            .finally(() => setLoading(false));
    }, []);

    if (loading) return <div className="page-wrapper"><Loader text="Loading your complaints..." /></div>;

    const statusOrder = { pending: 0, in_progress: 1, resolved: 2 };

    return (
        <div className="page-wrapper">
            <div className="container" style={{ maxWidth: 900, padding: '40px 20px' }}>
                <div className="animate-slide-up" style={{ marginBottom: 32 }}>
                    <h1 className="section-title">My Complaints</h1>
                    <p style={{ color: 'var(--text-muted)', marginTop: 4 }}>
                        {complaints.length} complaints submitted
                    </p>
                </div>

                {/* Stats */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 28 }}>
                    {[
                        { label: 'Pending', count: complaints.filter(c => c.status === 'pending').length, icon: ClockIcon, color: '#fbbf24' },
                        { label: 'In Progress', count: complaints.filter(c => c.status === 'in_progress').length, icon: ExclamationTriangleIcon, color: '#60a5fa' },
                        { label: 'Resolved', count: complaints.filter(c => c.status === 'resolved').length, icon: CheckCircleIcon, color: '#6ee7b7' },
                    ].map(s => (
                        <div key={s.label} className="glass-card" style={{ padding: 16, textAlign: 'center' }}>
                            <s.icon style={{ width: 22, height: 22, color: s.color, marginBottom: 4 }} />
                            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: s.color }}>{s.count}</div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{s.label}</div>
                        </div>
                    ))}
                </div>

                {complaints.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '60px 20px' }}>
                        <ClipboardDocumentListIcon style={{ width: 48, height: 48, color: 'var(--text-muted)', margin: '0 auto 16px' }} />
                        <p style={{ color: 'var(--text-muted)' }}>You haven't reported any issues yet.</p>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                        {complaints.map((c, i) => (
                            <div key={c.id} className="glass-card animate-fade-in" style={{
                                padding: '20px', animationDelay: `${i * 0.05}s`
                            }}>
                                <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                                    {/* Image */}
                                    {c.image_url && (
                                        <img src={c.image_url} alt={c.ai_category}
                                            style={{ width: 100, height: 80, borderRadius: 10, objectFit: 'cover' }} />
                                    )}

                                    {/* Details */}
                                    <div style={{ flex: 1, minWidth: 200 }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                                            <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>#{c.id} — {c.ai_category}</span>
                                            <PriorityBadge score={c.ai_priority} />
                                        </div>
                                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: 1.5, marginBottom: 10 }}>
                                            {c.description}
                                        </p>
                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
                                            <StatusBadge status={c.status} />
                                            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                                📍 {c.department_name}
                                            </span>
                                            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                                🕐 {new Date(c.created_at).toLocaleDateString()}
                                            </span>
                                            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                                👍 {c.upvote_count || 0}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Status Timeline */}
                                <div style={{
                                    marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--border)',
                                    display: 'flex', gap: 0
                                }}>
                                    {['pending', 'in_progress', 'resolved'].map((step, idx) => (
                                        <div key={step} style={{
                                            flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center',
                                            position: 'relative'
                                        }}>
                                            <div style={{
                                                width: 24, height: 24, borderRadius: '50%',
                                                background: statusOrder[c.status] >= statusOrder[step]
                                                    ? (step === 'resolved' ? 'var(--accent-green)' : 'var(--primary)')
                                                    : 'var(--border)',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                zIndex: 1
                                            }}>
                                                {statusOrder[c.status] >= statusOrder[step] && (
                                                    <CheckCircleIcon style={{ width: 14, height: 14, color: 'white' }} />
                                                )}
                                            </div>
                                            <span style={{
                                                fontSize: '0.7rem', marginTop: 6, textTransform: 'capitalize',
                                                color: statusOrder[c.status] >= statusOrder[step]
                                                    ? 'var(--text-primary)' : 'var(--text-muted)'
                                            }}>
                                                {step.replace('_', ' ')}
                                            </span>
                                            {idx < 2 && (
                                                <div style={{
                                                    position: 'absolute', top: 11, left: '50%', width: '100%', height: 2,
                                                    background: statusOrder[c.status] > statusOrder[step]
                                                        ? 'var(--primary)' : 'var(--border)',
                                                    zIndex: 0
                                                }} />
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
