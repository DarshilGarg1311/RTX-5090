import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { analyticsAPI } from '../services/api';
import {
    ShieldCheckIcon,
    ChartBarIcon,
    BoltIcon,
    MapPinIcon,
    ClockIcon,
    CheckCircleIcon,
    ExclamationTriangleIcon,
    ArrowRightIcon,
} from '@heroicons/react/24/outline';

function AnimatedCounter({ target, duration = 2000 }) {
    const [count, setCount] = useState(0);
    useEffect(() => {
        let start = 0;
        const step = Math.max(1, Math.floor(target / (duration / 30)));
        const timer = setInterval(() => {
            start += step;
            if (start >= target) { setCount(target); clearInterval(timer); }
            else setCount(start);
        }, 30);
        return () => clearInterval(timer);
    }, [target, duration]);
    return <span style={{ animation: 'countUp 0.5s ease-out' }}>{count}</span>;
}

export default function Landing() {
    const [stats, setStats] = useState({ total: 0, resolved: 0, pending: 0, inProgress: 0 });

    useEffect(() => {
        analyticsAPI.getOverview()
            .then(res => setStats(res.data))
            .catch(() => { });
    }, []);

    return (
        <div className="page-wrapper">
            {/* Hero Section */}
            <section style={{
                padding: '80px 20px 60px', textAlign: 'center',
                background: 'radial-gradient(ellipse at center top, rgba(37, 99, 235, 0.15) 0%, transparent 60%)'
            }}>
                <div className="container animate-slide-up">
                    <div style={{
                        display: 'inline-flex', alignItems: 'center', gap: 8,
                        padding: '6px 16px', borderRadius: 20,
                        background: 'rgba(37, 99, 235, 0.1)',
                        border: '1px solid rgba(37, 99, 235, 0.2)',
                        fontSize: '0.85rem', color: 'var(--primary-light)',
                        marginBottom: 24, fontWeight: 500
                    }}>
                        <BoltIcon style={{ width: 16, height: 16 }} />
                        AI-Powered Civic Intelligence
                    </div>

                    <h1 style={{
                        fontSize: 'clamp(2.5rem, 6vw, 4rem)', fontWeight: 900,
                        lineHeight: 1.1, marginBottom: 20
                    }}>
                        Report. Track.{' '}
                        <span style={{
                            background: 'linear-gradient(135deg, var(--primary-light), var(--accent))',
                            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'
                        }}>Resolve.</span>
                    </h1>

                    <p style={{
                        fontSize: '1.15rem', color: 'var(--text-secondary)',
                        maxWidth: 600, margin: '0 auto 36px', lineHeight: 1.7
                    }}>
                        Report community issues and let AI automatically categorize, prioritize,
                        and route your complaints to the right department.
                    </p>

                    <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
                        <Link to="/report">
                            <button className="btn-primary" style={{ padding: '14px 32px', fontSize: '1rem' }}>
                                <ExclamationTriangleIcon style={{ width: 20, height: 20 }} />
                                Report an Issue
                            </button>
                        </Link>
                        <Link to="/dashboard">
                            <button className="btn-secondary" style={{ padding: '14px 32px', fontSize: '1rem' }}>
                                <ChartBarIcon style={{ width: 20, height: 20 }} />
                                View Dashboard
                            </button>
                        </Link>
                    </div>
                </div>
            </section>

            {/* Live Stats */}
            <section style={{ padding: '40px 20px 60px' }}>
                <div className="container">
                    <div style={{
                        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                        gap: 16
                    }}>
                        {[
                            { label: 'Total Reports', value: stats.total, icon: ChartBarIcon, color: 'var(--primary-light)' },
                            { label: 'Pending', value: stats.pending, icon: ClockIcon, color: '#fbbf24' },
                            { label: 'In Progress', value: stats.inProgress, icon: BoltIcon, color: '#60a5fa' },
                            { label: 'Resolved', value: stats.resolved, icon: CheckCircleIcon, color: '#6ee7b7' },
                        ].map((stat, i) => (
                            <div key={stat.label} className={`glass-card animate-slide-up stagger-${i + 1}`}
                                style={{ padding: '24px', textAlign: 'center' }}>
                                <stat.icon style={{ width: 28, height: 28, color: stat.color, marginBottom: 10 }} />
                                <div style={{ fontSize: '2.2rem', fontWeight: 800, color: stat.color }}>
                                    <AnimatedCounter target={stat.value} />
                                </div>
                                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: 4 }}>
                                    {stat.label}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* How It Works */}
            <section style={{ padding: '40px 20px 80px' }}>
                <div className="container">
                    <h2 className="section-title" style={{ textAlign: 'center', marginBottom: 48 }}>
                        How It Works
                    </h2>
                    <div style={{
                        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                        gap: 24
                    }}>
                        {[
                            {
                                step: '01', title: 'Report', emoji: '📸',
                                desc: 'Upload a photo and describe the issue. Add location via map or GPS.'
                            },
                            {
                                step: '02', title: 'AI Analysis', emoji: '🧠',
                                desc: 'Our AI classifies the issue, detects urgency, checks for duplicates, and calculates priority.'
                            },
                            {
                                step: '03', title: 'Resolution', emoji: '✅',
                                desc: 'Complaints are routed to the right department and tracked until resolved.'
                            }
                        ].map((item, i) => (
                            <div key={item.step}
                                className={`glass-card animate-slide-up stagger-${i + 1}`}
                                style={{ padding: '32px', textAlign: 'center' }}>
                                <div style={{ fontSize: '3rem', marginBottom: 16 }}>{item.emoji}</div>
                                <div style={{
                                    fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary-light)',
                                    letterSpacing: '0.1em', marginBottom: 8
                                }}>STEP {item.step}</div>
                                <h3 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: 10 }}>{item.title}</h3>
                                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                                    {item.desc}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Features */}
            <section style={{ padding: '40px 20px 80px', background: 'rgba(37, 99, 235, 0.03)' }}>
                <div className="container">
                    <h2 className="section-title" style={{ textAlign: 'center', marginBottom: 48 }}>
                        Powered by Intelligence
                    </h2>
                    <div style={{
                        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                        gap: 20
                    }}>
                        {[
                            { icon: '🔍', title: 'Image Classification', desc: 'AI identifies issue type from uploaded images' },
                            { icon: '⚡', title: 'Urgency Detection', desc: 'NLP scans descriptions for emergency keywords' },
                            { icon: '🔄', title: 'Duplicate Detection', desc: 'Location + text similarity prevents redundancy' },
                            { icon: '📊', title: 'Priority Scoring', desc: 'Weighted formula combines all signals into 0-100 score' },
                            { icon: '🏛️', title: 'Auto Department Routing', desc: 'Complaints automatically sent to the right team' },
                            { icon: '⏰', title: 'Escalation Logic', desc: 'Unresolved issues auto-escalated after 7 days' },
                        ].map((f, i) => (
                            <div key={f.title} style={{
                                padding: '20px', borderRadius: 12,
                                border: '1px solid var(--border)',
                                background: 'rgba(30, 41, 59, 0.5)',
                                transition: 'all 0.3s ease'
                            }}>
                                <div style={{ fontSize: '1.5rem', marginBottom: 10 }}>{f.icon}</div>
                                <h4 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: 6 }}>{f.title}</h4>
                                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>{f.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section style={{ padding: '60px 20px 80px', textAlign: 'center' }}>
                <div className="container">
                    <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: 16 }}>
                        Ready to make your city better?
                    </h2>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: 30, fontSize: '1.05rem' }}>
                        Join thousands of citizens reporting and tracking civic issues.
                    </p>
                    <Link to="/register">
                        <button className="btn-primary" style={{ padding: '14px 36px', fontSize: '1rem' }}>
                            Get Started <ArrowRightIcon style={{ width: 18, height: 18 }} />
                        </button>
                    </Link>
                </div>
            </section>

            {/* Footer */}
            <footer style={{
                padding: '30px 20px', borderTop: '1px solid var(--border)',
                textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem'
            }}>
                <div className="container">
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 8 }}>
                        <ShieldCheckIcon style={{ width: 18, height: 18, color: 'var(--primary-light)' }} />
                        <span style={{ fontWeight: 600 }}>CivicTrack</span>
                    </div>
                    <p>AI-Powered Civic Intelligence Platform · Built for Smart Governance</p>
                </div>
            </footer>
        </div>
    );
}
