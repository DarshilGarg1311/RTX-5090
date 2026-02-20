import { useState, useEffect } from 'react';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
    Chart as ChartJS, CategoryScale, LinearScale, BarElement,
    Title, Tooltip, Legend, ArcElement
} from 'chart.js';
import { analyticsAPI } from '../services/api';
import Loader from '../components/Loader';
import {
    ChartBarIcon, ClockIcon, BuildingOfficeIcon,
    CheckCircleIcon, ExclamationTriangleIcon
} from '@heroicons/react/24/outline';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        legend: { labels: { color: '#94a3b8', font: { size: 12 } } },
        tooltip: {
            backgroundColor: '#1e293b',
            titleColor: '#f1f5f9',
            bodyColor: '#94a3b8',
            borderColor: '#334155',
            borderWidth: 1,
            cornerRadius: 8
        }
    },
    scales: {
        x: { ticks: { color: '#64748b' }, grid: { color: 'rgba(51, 65, 85, 0.3)' } },
        y: { ticks: { color: '#64748b' }, grid: { color: 'rgba(51, 65, 85, 0.3)' } }
    }
};

export default function Analytics() {
    const [overview, setOverview] = useState(null);
    const [departments, setDepartments] = useState([]);
    const [trends, setTrends] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([
            analyticsAPI.getOverview(),
            analyticsAPI.getByDepartment(),
            analyticsAPI.getTrends()
        ]).then(([ov, dept, tr]) => {
            setOverview(ov.data);
            setDepartments(dept.data.departments);
            setTrends(tr.data);
        }).catch(() => { })
            .finally(() => setLoading(false));
    }, []);

    if (loading) return <div className="page-wrapper"><Loader text="Loading analytics..." /></div>;

    const departmentChart = {
        labels: departments.map(d => d.name),
        datasets: [
            {
                label: 'Total',
                data: departments.map(d => d.total),
                backgroundColor: 'rgba(37, 99, 235, 0.6)',
                borderRadius: 6
            },
            {
                label: 'Resolved',
                data: departments.map(d => d.resolved),
                backgroundColor: 'rgba(16, 185, 129, 0.6)',
                borderRadius: 6
            }
        ]
    };

    const categoryChart = {
        labels: trends?.byCategory?.map(c => c.category) || [],
        datasets: [{
            data: trends?.byCategory?.map(c => c.count) || [],
            backgroundColor: [
                'rgba(37, 99, 235, 0.7)', 'rgba(239, 68, 68, 0.7)',
                'rgba(16, 185, 129, 0.7)', 'rgba(245, 158, 11, 0.7)',
                'rgba(139, 92, 246, 0.7)', 'rgba(6, 182, 212, 0.7)',
                'rgba(100, 116, 139, 0.7)'
            ],
            borderWidth: 0
        }]
    };

    const trendChart = {
        labels: trends?.daily?.map(d => d.date) || [],
        datasets: [
            {
                label: 'New Complaints',
                data: trends?.daily?.map(d => d.count) || [],
                backgroundColor: 'rgba(37, 99, 235, 0.6)',
                borderRadius: 4
            },
            {
                label: 'Resolved',
                data: trends?.daily?.map(d => d.resolved) || [],
                backgroundColor: 'rgba(16, 185, 129, 0.6)',
                borderRadius: 4
            }
        ]
    };

    return (
        <div className="page-wrapper">
            <div className="container" style={{ padding: '40px 20px' }}>
                <div className="animate-slide-up" style={{ marginBottom: 32 }}>
                    <h1 className="section-title">Analytics Dashboard</h1>
                    <p style={{ color: 'var(--text-muted)', marginTop: 4 }}>
                        Real-time insights into civic complaint data
                    </p>
                </div>

                {/* Overview Stats */}
                <div style={{
                    display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                    gap: 14, marginBottom: 28
                }}>
                    {[
                        { label: 'Total Complaints', value: overview?.total || 0, icon: ChartBarIcon, color: 'var(--primary-light)' },
                        { label: 'Pending', value: overview?.pending || 0, icon: ExclamationTriangleIcon, color: '#fbbf24' },
                        { label: 'In Progress', value: overview?.inProgress || 0, icon: ClockIcon, color: '#60a5fa' },
                        { label: 'Resolved', value: overview?.resolved || 0, icon: CheckCircleIcon, color: '#6ee7b7' },
                        { label: 'Resolution Rate', value: `${overview?.resolutionRate || 0}%`, icon: ChartBarIcon, color: 'var(--accent)' },
                        { label: 'Avg Resolution', value: `${overview?.avgResolutionHours || 0}h`, icon: ClockIcon, color: '#c084fc' },
                    ].map(s => (
                        <div key={s.label} className="glass-card" style={{ padding: 20, textAlign: 'center' }}>
                            <s.icon style={{ width: 22, height: 22, color: s.color, marginBottom: 6 }} />
                            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: s.color }}>
                                {s.value}
                            </div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 2 }}>{s.label}</div>
                        </div>
                    ))}
                </div>

                {/* Charts Grid */}
                <div style={{
                    display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
                    gap: 20, marginBottom: 28
                }}>
                    {/* Department Performance */}
                    <div className="glass-card" style={{ padding: 24 }}>
                        <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
                            <BuildingOfficeIcon style={{ width: 20, height: 20, color: 'var(--primary-light)' }} />
                            Department Performance
                        </h3>
                        <div style={{ height: 300 }}>
                            <Bar data={departmentChart} options={chartOptions} />
                        </div>
                    </div>

                    {/* Category Distribution */}
                    <div className="glass-card" style={{ padding: 24 }}>
                        <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
                            <ChartBarIcon style={{ width: 20, height: 20, color: 'var(--primary-light)' }} />
                            Complaints by Category
                        </h3>
                        <div style={{ height: 300, display: 'flex', justifyContent: 'center' }}>
                            <Doughnut data={categoryChart} options={{
                                ...chartOptions,
                                scales: undefined,
                                cutout: '55%'
                            }} />
                        </div>
                    </div>
                </div>

                {/* Trend Chart */}
                <div className="glass-card" style={{ padding: 24 }}>
                    <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
                        <ChartBarIcon style={{ width: 20, height: 20, color: 'var(--primary-light)' }} />
                        Daily Trends (Last 30 Days)
                    </h3>
                    <div style={{ height: 300 }}>
                        <Bar data={trendChart} options={chartOptions} />
                    </div>
                </div>

                {/* Department Table */}
                <div className="glass-card" style={{ marginTop: 20, overflow: 'hidden' }}>
                    <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
                        <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>Department Breakdown</h3>
                    </div>
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ borderBottom: '1px solid var(--border)' }}>
                                    {['Department', 'Total', 'Pending', 'In Progress', 'Resolved', 'Avg Priority'].map(h => (
                                        <th key={h} style={{
                                            padding: '12px 16px', textAlign: 'left',
                                            fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)',
                                            textTransform: 'uppercase'
                                        }}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {departments.map(d => (
                                    <tr key={d.id} style={{ borderBottom: '1px solid var(--border)' }}>
                                        <td style={{ padding: '12px 16px', fontWeight: 600, fontSize: '0.9rem' }}>{d.name}</td>
                                        <td style={{ padding: '12px 16px', fontSize: '0.9rem' }}>{d.total}</td>
                                        <td style={{ padding: '12px 16px', fontSize: '0.9rem', color: '#fbbf24' }}>{d.pending}</td>
                                        <td style={{ padding: '12px 16px', fontSize: '0.9rem', color: '#60a5fa' }}>{d.in_progress}</td>
                                        <td style={{ padding: '12px 16px', fontSize: '0.9rem', color: '#6ee7b7' }}>{d.resolved}</td>
                                        <td style={{ padding: '12px 16px', fontSize: '0.9rem' }}>{d.avg_priority || '-'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
