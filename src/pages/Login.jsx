import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import { EnvelopeIcon, LockClosedIcon, ArrowRightIcon } from '@heroicons/react/24/outline';

export default function Login() {
    const [form, setForm] = useState({ email: '', password: '' });
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const toast = useToast();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.email || !form.password) {
            toast.error('Please fill in all fields');
            return;
        }
        setLoading(true);
        try {
            const data = await login(form.email, form.password);
            toast.success(`Welcome back, ${data.user.name}!`);
            if (data.user.role === 'admin') navigate('/admin');
            else if (data.user.role === 'superadmin') navigate('/analytics');
            else navigate('/dashboard');
        } catch (err) {
            toast.error(err.response?.data?.error || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="page-wrapper" style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh'
        }}>
            <div className="animate-slide-up" style={{
                maxWidth: 440, width: '100%', padding: '0 20px'
            }}>
                <div className="glass-card" style={{ padding: '40px 32px' }}>
                    <div style={{ textAlign: 'center', marginBottom: 32 }}>
                        <div style={{
                            width: 56, height: 56, borderRadius: 14, margin: '0 auto 16px',
                            background: 'linear-gradient(135deg, var(--primary), var(--accent))',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: '1.5rem', fontWeight: 800, color: 'white'
                        }}>C</div>
                        <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Welcome Back</h1>
                        <p style={{ color: 'var(--text-muted)', marginTop: 6, fontSize: '0.9rem' }}>
                            Sign in to your CivicTrack account
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                        <div>
                            <label className="input-label">Email</label>
                            <div style={{ position: 'relative' }}>
                                <EnvelopeIcon style={{
                                    position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
                                    width: 18, height: 18, color: 'var(--text-muted)'
                                }} />
                                <input type="email" className="input-field" style={{ paddingLeft: 40 }}
                                    placeholder="you@example.com"
                                    value={form.email}
                                    onChange={e => setForm({ ...form, email: e.target.value })}
                                />
                            </div>
                        </div>

                        <div>
                            <label className="input-label">Password</label>
                            <div style={{ position: 'relative' }}>
                                <LockClosedIcon style={{
                                    position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
                                    width: 18, height: 18, color: 'var(--text-muted)'
                                }} />
                                <input type="password" className="input-field" style={{ paddingLeft: 40 }}
                                    placeholder="••••••••"
                                    value={form.password}
                                    onChange={e => setForm({ ...form, password: e.target.value })}
                                />
                            </div>
                        </div>

                        <button type="submit" className="btn-primary"
                            disabled={loading}
                            style={{
                                width: '100%', justifyContent: 'center', padding: '14px',
                                fontSize: '1rem', marginTop: 8, opacity: loading ? 0.7 : 1
                            }}>
                            {loading ? 'Signing in...' : 'Sign In'}
                            {!loading && <ArrowRightIcon style={{ width: 18, height: 18 }} />}
                        </button>
                    </form>

                    <p style={{
                        textAlign: 'center', marginTop: 24,
                        fontSize: '0.9rem', color: 'var(--text-muted)'
                    }}>
                        Don't have an account?{' '}
                        <Link to="/register" style={{ color: 'var(--primary-light)', textDecoration: 'none', fontWeight: 600 }}>
                            Sign Up
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
