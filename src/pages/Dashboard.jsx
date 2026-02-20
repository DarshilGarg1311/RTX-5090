import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { complaintsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import ComplaintCard from '../components/ComplaintCard';
import Loader from '../components/Loader';
import {
    FunnelIcon, ArrowsUpDownIcon, MagnifyingGlassIcon
} from '@heroicons/react/24/outline';

const CATEGORIES = [
    'All', 'Pothole / Road Damage', 'Garbage / Waste', 'Water Leakage',
    'Streetlight Damage', 'Electrical Issue', 'Park / Green Area', 'General'
];

export default function Dashboard() {
    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({ status: '', category: '', sort: 'priority' });
    const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
    const { isAuthenticated } = useAuth();
    const toast = useToast();
    const navigate = useNavigate();

    const fetchComplaints = async () => {
        setLoading(true);
        try {
            const params = { page: pagination.page, limit: 12 };
            if (filters.status) params.status = filters.status;
            if (filters.category && filters.category !== 'All') params.category = filters.category;
            if (filters.sort) params.sort = filters.sort;

            const res = await complaintsAPI.getAll(params);
            setComplaints(res.data.complaints);
            setPagination(res.data.pagination);
        } catch (err) {
            toast.error('Failed to load complaints');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchComplaints(); }, [filters, pagination.page]);

    const handleUpvote = async (id) => {
        if (!isAuthenticated) { toast.info('Please login to upvote'); navigate('/login'); return; }
        try {
            await complaintsAPI.upvote(id);
            fetchComplaints();
        } catch { toast.error('Failed to upvote'); }
    };

    return (
        <div className="page-wrapper">
            <div className="container" style={{ padding: '40px 20px' }}>
                <div className="animate-slide-up" style={{ marginBottom: 32 }}>
                    <h1 className="section-title">Public Dashboard</h1>
                    <p style={{ color: 'var(--text-muted)', marginTop: 4 }}>
                        {pagination.total} complaints reported · Sorted by AI priority
                    </p>
                </div>

                {/* Filters */}
                <div className="glass-card" style={{
                    padding: '16px 20px', marginBottom: 24,
                    display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center'
                }}>
                    <FunnelIcon style={{ width: 18, height: 18, color: 'var(--text-muted)' }} />

                    <select className="input-field" style={{ width: 'auto', minWidth: 160, padding: '8px 36px 8px 12px' }}
                        value={filters.category}
                        onChange={e => setFilters({ ...filters, category: e.target.value })}>
                        {CATEGORIES.map(c => <option key={c} value={c === 'All' ? '' : c}>{c}</option>)}
                    </select>

                    <select className="input-field" style={{ width: 'auto', minWidth: 140, padding: '8px 36px 8px 12px' }}
                        value={filters.status}
                        onChange={e => setFilters({ ...filters, status: e.target.value })}>
                        <option value="">All Status</option>
                        <option value="pending">Pending</option>
                        <option value="in_progress">In Progress</option>
                        <option value="resolved">Resolved</option>
                    </select>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <ArrowsUpDownIcon style={{ width: 16, height: 16, color: 'var(--text-muted)' }} />
                        {['priority', 'date', 'upvotes'].map(s => (
                            <button key={s} onClick={() => setFilters({ ...filters, sort: s })}
                                style={{
                                    padding: '6px 14px', borderRadius: 8, fontSize: '0.8rem',
                                    fontWeight: 600, cursor: 'pointer', border: 'none',
                                    background: filters.sort === s ? 'rgba(37, 99, 235, 0.2)' : 'transparent',
                                    color: filters.sort === s ? 'var(--primary-light)' : 'var(--text-muted)',
                                    transition: 'all 0.2s', textTransform: 'capitalize'
                                }}>
                                {s}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Complaints Grid */}
                {loading ? (
                    <Loader text="Loading complaints..." />
                ) : complaints.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '60px 20px' }}>
                        <MagnifyingGlassIcon style={{ width: 48, height: 48, color: 'var(--text-muted)', margin: '0 auto 16px' }} />
                        <p style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>No complaints found</p>
                    </div>
                ) : (
                    <>
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                            gap: 20
                        }}>
                            {complaints.map(c => (
                                <ComplaintCard key={c.id} complaint={c}
                                    onUpvote={handleUpvote}
                                    onClick={() => navigate(`/dashboard`)} />
                            ))}
                        </div>

                        {/* Pagination */}
                        {pagination.pages > 1 && (
                            <div style={{
                                display: 'flex', justifyContent: 'center', gap: 8, marginTop: 32
                            }}>
                                {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(p => (
                                    <button key={p} onClick={() => setPagination({ ...pagination, page: p })}
                                        style={{
                                            width: 36, height: 36, borderRadius: 8, border: 'none',
                                            cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem',
                                            background: p === pagination.page ? 'var(--primary)' : 'var(--bg-surface)',
                                            color: p === pagination.page ? 'white' : 'var(--text-muted)',
                                            transition: 'all 0.2s'
                                        }}>
                                        {p}
                                    </button>
                                ))}
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
