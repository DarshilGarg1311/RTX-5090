import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    Bars3Icon,
    XMarkIcon,
    MapPinIcon,
    ChartBarIcon,
    PlusCircleIcon,
    ClipboardDocumentListIcon,
    ArrowRightOnRectangleIcon,
    UserCircleIcon,
    ShieldCheckIcon
} from '@heroicons/react/24/outline';

export default function Navbar() {
    const [mobileOpen, setMobileOpen] = useState(false);
    const { user, isAuthenticated, isAdmin, isSuperAdmin, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const isActive = (path) => location.pathname === path;

    const navLinks = [
        { to: '/dashboard', label: 'Dashboard', icon: ChartBarIcon },
        { to: '/map', label: 'Map View', icon: MapPinIcon },
    ];

    if (isAuthenticated) {
        navLinks.push({ to: '/report', label: 'Report Issue', icon: PlusCircleIcon });
        if (!isAdmin && !isSuperAdmin) {
            navLinks.push({ to: '/track', label: 'My Complaints', icon: ClipboardDocumentListIcon });
        }
    }

    if (isAdmin || isSuperAdmin) {
        navLinks.push({ to: '/admin', label: 'Admin Panel', icon: ShieldCheckIcon });
    }

    if (isSuperAdmin) {
        navLinks.push({ to: '/analytics', label: 'Analytics', icon: ChartBarIcon });
    }

    return (
        <nav style={{
            position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
            background: 'rgba(15, 23, 42, 0.9)', backdropFilter: 'blur(12px)',
            borderBottom: '1px solid var(--border)'
        }}>
            <div className="container" style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                height: '70px'
            }}>
                {/* Logo */}
                <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{
                        width: 36, height: 36, borderRadius: 10,
                        background: 'linear-gradient(135deg, var(--primary), var(--accent))',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '1.2rem', fontWeight: 800, color: 'white'
                    }}>C</div>
                    <span style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                        Civic<span style={{ color: 'var(--primary-light)' }}>Track</span>
                    </span>
                </Link>

                {/* Desktop Nav */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                    className="desktop-nav">
                    {navLinks.map(link => (
                        <Link key={link.to} to={link.to} style={{
                            textDecoration: 'none', padding: '8px 16px', borderRadius: 8,
                            display: 'flex', alignItems: 'center', gap: '6px',
                            fontSize: '0.9rem', fontWeight: 500,
                            color: isActive(link.to) ? 'var(--primary-light)' : 'var(--text-secondary)',
                            background: isActive(link.to) ? 'rgba(37, 99, 235, 0.1)' : 'transparent',
                            transition: 'all 0.2s ease'
                        }}>
                            <link.icon style={{ width: 18, height: 18 }} />
                            {link.label}
                        </Link>
                    ))}
                </div>

                {/* Auth Buttons */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}
                    className="desktop-nav">
                    {isAuthenticated ? (
                        <>
                            <div style={{
                                display: 'flex', alignItems: 'center', gap: '8px',
                                padding: '6px 14px', borderRadius: 8,
                                background: 'rgba(37, 99, 235, 0.1)',
                                border: '1px solid rgba(37, 99, 235, 0.3)',
                                fontSize: '0.85rem', color: 'var(--text-secondary)'
                            }}>
                                <UserCircleIcon style={{ width: 18, height: 18, color: 'var(--primary-light)' }} />
                                <span style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{user.name}</span>
                                <span style={{
                                    fontSize: '0.7rem', padding: '2px 8px', borderRadius: 20,
                                    background: user.role === 'admin' ? 'rgba(245, 158, 11, 0.2)' : 'rgba(16, 185, 129, 0.2)',
                                    color: user.role === 'admin' ? '#fbbf24' : '#6ee7b7',
                                    fontWeight: 600, textTransform: 'uppercase'
                                }}>{user.role}</span>
                            </div>
                            <button onClick={handleLogout} className="btn-secondary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
                                <ArrowRightOnRectangleIcon style={{ width: 16, height: 16 }} />
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login">
                                <button className="btn-secondary" style={{ padding: '8px 18px', fontSize: '0.85rem' }}>
                                    Log In
                                </button>
                            </Link>
                            <Link to="/register">
                                <button className="btn-primary" style={{ padding: '8px 18px', fontSize: '0.85rem' }}>
                                    Sign Up
                                </button>
                            </Link>
                        </>
                    )}
                </div>

                {/* Mobile Menu Button */}
                <button onClick={() => setMobileOpen(!mobileOpen)}
                    className="mobile-menu-btn"
                    style={{
                        display: 'none', background: 'none', border: 'none',
                        color: 'var(--text-primary)', cursor: 'pointer'
                    }}>
                    {mobileOpen ? <XMarkIcon style={{ width: 28, height: 28 }} /> : <Bars3Icon style={{ width: 28, height: 28 }} />}
                </button>
            </div>

            {/* Mobile Menu */}
            {mobileOpen && (
                <div className="mobile-menu" style={{
                    padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '6px',
                    borderTop: '1px solid var(--border)', background: 'var(--bg-dark)'
                }}>
                    {navLinks.map(link => (
                        <Link key={link.to} to={link.to} onClick={() => setMobileOpen(false)} style={{
                            textDecoration: 'none', padding: '10px 16px', borderRadius: 8,
                            display: 'flex', alignItems: 'center', gap: '10px',
                            color: isActive(link.to) ? 'var(--primary-light)' : 'var(--text-secondary)',
                            background: isActive(link.to) ? 'rgba(37, 99, 235, 0.1)' : 'transparent',
                        }}>
                            <link.icon style={{ width: 20, height: 20 }} />
                            {link.label}
                        </Link>
                    ))}
                    <div style={{ borderTop: '1px solid var(--border)', paddingTop: '10px', marginTop: '6px' }}>
                        {isAuthenticated ? (
                            <button onClick={() => { handleLogout(); setMobileOpen(false); }}
                                className="btn-secondary" style={{ width: '100%', justifyContent: 'center' }}>
                                Logout
                            </button>
                        ) : (
                            <div style={{ display: 'flex', gap: '8px' }}>
                                <Link to="/login" style={{ flex: 1 }} onClick={() => setMobileOpen(false)}>
                                    <button className="btn-secondary" style={{ width: '100%', justifyContent: 'center' }}>Log In</button>
                                </Link>
                                <Link to="/register" style={{ flex: 1 }} onClick={() => setMobileOpen(false)}>
                                    <button className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}>Sign Up</button>
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            )}

            <style>{`
        @media (max-width: 768px) {
          .desktop-nav { display: none !important; }
          .mobile-menu-btn { display: block !important; }
        }
      `}</style>
        </nav>
    );
}
