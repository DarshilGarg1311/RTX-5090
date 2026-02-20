import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import { authAPI } from '../services/api';
import { UserIcon, EnvelopeIcon, LockClosedIcon, ArrowRightIcon } from '@heroicons/react/24/outline';

export default function Register() {
    const [form, setForm] = useState({ name: '', email: '', password: '', role: 'citizen', department_id: '' });
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(false);
    const { register } = useAuth();
    const toast = useToast();
    const navigate = useNavigate();

    useEffect(() => {
        authAPI.getDepartments().then(res => setDepartments(res.data.departments)).catch(() => { });
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.name || !form.email || !form.password) {
            toast.error('Please fill in all required fields');
            return;
        }
        if (form.password.length < 6) {
            toast.error('Password must be at least 6 characters');
            return;
        }
        if (form.role === 'admin' && !form.department_id) {
            toast.error('Please select a department for admin role');
            return;
        }
        setLoading(true);
        try {
            await register(form);
            toast.success('Account created successfully!');
            if (form.role === 'admin') navigate('/admin');
            else navigate('/dashboard');
        } catch (err) {
            toast.error(err.response?.data?.error || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="page-wrapper" style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh'
        }}>
            <div className="animate-slide-up" style={{ maxWidth: 480, width: '100%', padding: '0 20px' }}>
                <div className="glass-card" style={{ padding: '36px 32px' }}>
                    <div style={{ textAlign: 'center', marginBottom: 28 }}>
                        <div style={{
                            width: 56, height: 56, borderRadius: 14, margin: '0 auto 16px',
                            background: 'linear-gradient(135deg, var(--primary), var(--accent))',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: '1.5rem', fontWeight: 800, color: 'white'
                        }}>C</div>
                        <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Create Account</h1>
                        <p style={{ color: 'var(--text-muted)', marginTop: 6, fontSize: '0.9rem' }}>
                            Join CivicTrack and make your city better
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        <div>
                            <label className="input-label">Full Name</label>
                            <div style={{ position: 'relative' }}>
                                <UserIcon style={{
                                    position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
                                    width: 18, height: 18, color: 'var(--text-muted)'
                                }} />
                                <input type="text" className="input-field" style={{ paddingLeft: 40 }}
                                    placeholder="John Doe"
                                    value={form.name}
                                    onChange={e => setForm({ ...form, name: e.target.value })}
                                />
                            </div>
                        </div>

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
                                    placeholder="••••••••  (min 6 characters)"
                                    value={form.password}
                                    onChange={e => setForm({ ...form, password: e.target.value })}
                                />
                            </div>
                        </div>

                        {/* Role Selection */}
                        <div>
                            <label className="input-label">I am a</label>
                            <div style={{ display: 'flex', gap: 10 }}>
                                {['citizen', 'admin'].map(role => (
                                    <button key={role} type="button"
                                        onClick={() => setForm({ ...form, role, department_id: '' })}
                                        style={{
                                            flex: 1, padding: '10px', borderRadius: 10, cursor: 'pointer',
                                            border: `2px solid ${form.role === role ? 'var(--primary)' : 'var(--border)'}`,
                                            background: form.role === role ? 'rgba(37, 99, 235, 0.1)' : 'transparent',
                                            color: form.role === role ? 'var(--primary-light)' : 'var(--text-muted)',
                                            fontWeight: 600, fontSize: '0.9rem', textTransform: 'capitalize',
                                            transition: 'all 0.2s'
                                        }}>
                                        {role === 'citizen' ? '👤 Citizen' : '🏛️ Dept Admin'}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Department selector for admin */}
                        {form.role === 'admin' && (
                            <div className="animate-fade-in">
                                <label className="input-label">Department</label>
                                <select className="input-field"
                                    value={form.department_id}
                                    onChange={e => setForm({ ...form, department_id: e.target.value })}>
                                    <option value="">Select department...</option>
                                    {departments.map(d => (
                                        <option key={d.id} value={d.id}>{d.name}</option>
                                    ))}
                                </select>
                            </div>
                        )}

                        <button type="submit" className="btn-primary"
                            disabled={loading}
                            style={{
                                width: '100%', justifyContent: 'center', padding: '14px',
                                fontSize: '1rem', marginTop: 8, opacity: loading ? 0.7 : 1
                            }}>
                            {loading ? 'Creating account...' : 'Create Account'}
                            {!loading && <ArrowRightIcon style={{ width: 18, height: 18 }} />}
                        </button>
                    </form>

                    <p style={{
                        textAlign: 'center', marginTop: 20,
                        fontSize: '0.9rem', color: 'var(--text-muted)'
                    }}>
                        Already have an account?{' '}
                        <Link to="/login" style={{ color: 'var(--primary-light)', textDecoration: 'none', fontWeight: 600 }}>
                            Sign In
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
