import { useState, useEffect } from 'react';
import { adminAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import Modal from '../components/Modal';
import Loader from '../components/Loader';
import {
    ShieldCheckIcon, CheckCircleIcon, ClockIcon,
    PlayIcon, DocumentTextIcon
} from '@heroicons/react/24/outline';

export default function AdminPanel() {
    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('');
    const [resolveModal, setResolveModal] = useState(null);
    const [resolveForm, setResolveForm] = useState({ note: '' });
    const [proofImage, setProofImage] = useState(null);
    const { user } = useAuth();
    const toast = useToast();

    const fetchComplaints = async () => {
        setLoading(true);
        try {
            const params = {};
            if (filter) params.status = filter;
            const res = await adminAPI.getComplaints(params);
            setComplaints(res.data.complaints);
        } catch (err) {
            toast.error('Failed to load complaints');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchComplaints(); }, [filter]);

    const handleStatusUpdate = async (id, status) => {
        try {
            await adminAPI.updateStatus(id, status);
            toast.success(`Status updated to ${status.replace('_', ' ')}`);
            fetchComplaints();
        } catch (err) {
            toast.error(err.response?.data?.error || 'Failed to update status');
        }
    };

    const handleResolve = async () => {
        if (!resolveModal) return;
        try {
            const formData = new FormData();
            formData.append('note', resolveForm.note);
            if (proofImage) formData.append('proof_image', proofImage);

            await adminAPI.resolve(resolveModal.id, formData);
            toast.success('Complaint resolved!');
            setResolveModal(null);
            setResolveForm({ note: '' });
            setProofImage(null);
            fetchComplaints();
        } catch (err) {
            toast.error('Failed to resolve complaint');
        }
    };

    if (loading) return <div className="page-wrapper"><Loader text="Loading complaints..." /></div>;

    const stats = {
        total: complaints.length,
        pending: complaints.filter(c => c.status === 'pending').length,
        inProgress: complaints.filter(c => c.status === 'in_progress').length,
        resolved: complaints.filter(c => c.status === 'resolved').length,
    };

    return (
        <div className="page-wrapper">
            <div className="container" style={{ padding: '40px 20px' }}>
                <div className="animate-slide-up" style={{ marginBottom: 28 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                        <ShieldCheckIcon style={{ width: 28, height: 28, color: 'var(--primary-light)' }} />
                        <h1 className="section-title">Admin Panel</h1>
                    </div>
                    <p style={{ color: 'var(--text-muted)' }}>
                        Department: <strong style={{ color: 'var(--text-primary)' }}>
                            {user?.role === 'superadmin' ? 'All Departments' : 'Your Department'}
                        </strong>
                    </p>
                </div>

                {/* Stats */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 24 }}>
                    {[
                        { label: 'Total', value: stats.total, color: 'var(--primary-light)', icon: DocumentTextIcon },
                        { label: 'Pending', value: stats.pending, color: '#fbbf24', icon: ClockIcon },
                        { label: 'In Progress', value: stats.inProgress, color: '#60a5fa', icon: PlayIcon },
                        { label: 'Resolved', value: stats.resolved, color: '#6ee7b7', icon: CheckCircleIcon },
                    ].map(s => (
                        <div key={s.label} className="glass-card" style={{ padding: 16, textAlign: 'center' }}>
                            <s.icon style={{ width: 20, height: 20, color: s.color, marginBottom: 4 }} />
                            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: s.color }}>{s.value}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{s.label}</div>
                        </div>
                    ))}
                </div>

                {/* Filter Tabs */}
                <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
                    {['', 'pending', 'in_progress', 'resolved'].map(f => (
                        <button key={f} onClick={() => setFilter(f)}
                            style={{
                                padding: '8px 18px', borderRadius: 8, border: 'none',
                                cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600,
                                background: filter === f ? 'rgba(37, 99, 235, 0.2)' : 'var(--bg-surface)',
                                color: filter === f ? 'var(--primary-light)' : 'var(--text-muted)',
                                transition: 'all 0.2s'
                            }}>
                            {f === '' ? 'All' : f.replace('_', ' ').replace(/^\w/, c => c.toUpperCase())}
                        </button>
                    ))}
                </div>

                {/* Complaints Table */}
                <div className="glass-card" style={{ overflow: 'hidden' }}>
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ borderBottom: '1px solid var(--border)' }}>
                                    {['ID', 'Category', 'Description', 'Priority', 'Status', 'Upvotes', 'Actions'].map(h => (
                                        <th key={h} style={{
                                            padding: '14px 16px', textAlign: 'left',
                                            fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)',
                                            textTransform: 'uppercase', letterSpacing: '0.05em'
                                        }}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {complaints.map(c => (
                                    <tr key={c.id} style={{
                                        borderBottom: '1px solid var(--border)',
                                        transition: 'background 0.2s'
                                    }}
                                        onMouseOver={e => e.currentTarget.style.background = 'rgba(37, 99, 235, 0.05)'}
                                        onMouseOut={e => e.currentTarget.style.background = 'transparent'}>
                                        <td style={{ padding: '12px 16px', fontSize: '0.85rem', fontWeight: 600 }}>#{c.id}</td>
                                        <td style={{ padding: '12px 16px' }}>
                                            <span style={{
                                                fontSize: '0.8rem', fontWeight: 500,
                                                padding: '3px 8px', borderRadius: 6,
                                                background: 'rgba(37, 99, 235, 0.1)', color: 'var(--primary-light)'
                                            }}>{c.ai_category}</span>
                                        </td>
                                        <td style={{
                                            padding: '12px 16px', fontSize: '0.85rem',
                                            color: 'var(--text-secondary)', maxWidth: 250,
                                            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'
                                        }}>
                                            {c.description}
                                        </td>
                                        <td style={{ padding: '12px 16px' }}><PriorityBadge score={c.ai_priority} /></td>
                                        <td style={{ padding: '12px 16px' }}><StatusBadge status={c.status} /></td>
                                        <td style={{ padding: '12px 16px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                            👍 {c.upvote_count || 0}
                                        </td>
                                        <td style={{ padding: '12px 16px' }}>
                                            <div style={{ display: 'flex', gap: 6 }}>
                                                {c.status === 'pending' && (
                                                    <button onClick={() => handleStatusUpdate(c.id, 'in_progress')}
                                                        style={{
                                                            padding: '5px 10px', borderRadius: 6, border: 'none',
                                                            background: 'rgba(59, 130, 246, 0.15)', color: '#60a5fa',
                                                            fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer'
                                                        }}>
                                                        ▶ Start
                                                    </button>
                                                )}
                                                {c.status === 'in_progress' && (
                                                    <button onClick={() => setResolveModal(c)}
                                                        style={{
                                                            padding: '5px 10px', borderRadius: 6, border: 'none',
                                                            background: 'rgba(16, 185, 129, 0.15)', color: '#6ee7b7',
                                                            fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer'
                                                        }}>
                                                        ✅ Resolve
                                                    </button>
                                                )}
                                                {c.status === 'resolved' && (
                                                    <span style={{ fontSize: '0.8rem', color: 'var(--accent-green)' }}>✅ Done</span>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {complaints.length === 0 && (
                        <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
                            No complaints found
                        </div>
                    )}
                </div>
            </div>

            {/* Resolve Modal */}
            <Modal isOpen={!!resolveModal} onClose={() => setResolveModal(null)} title="Resolve Complaint">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                        Resolving complaint <strong>#{resolveModal?.id}</strong> — {resolveModal?.ai_category}
                    </p>
                    <div>
                        <label className="input-label">Resolution Note</label>
                        <textarea className="input-field" rows={3}
                            placeholder="Describe what was done to fix the issue..."
                            value={resolveForm.note}
                            onChange={e => setResolveForm({ ...resolveForm, note: e.target.value })} />
                    </div>
                    <div>
                        <label className="input-label">Proof Image (optional)</label>
                        <input type="file" accept="image/*"
                            onChange={e => setProofImage(e.target.files[0])}
                            className="input-field" style={{ padding: 8 }} />
                    </div>
                    <button onClick={handleResolve} className="btn-primary"
                        style={{ width: '100%', justifyContent: 'center' }}>
                        Mark as Resolved
                    </button>
                </div>
            </Modal>
        </div>
    );
}
