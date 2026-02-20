import { XMarkIcon } from '@heroicons/react/24/outline';

export default function Modal({ isOpen, onClose, title, children }) {
    if (!isOpen) return null;

    return (
        <div onClick={onClose} style={{
            position: 'fixed', inset: 0, zIndex: 9998,
            background: 'rgba(0, 0, 0, 0.6)', backdropFilter: 'blur(4px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: 20, animation: 'fadeIn 0.2s ease-out'
        }}>
            <div onClick={e => e.stopPropagation()} style={{
                background: 'var(--bg-surface)', borderRadius: 16,
                border: '1px solid var(--border)',
                maxWidth: 560, width: '100%', maxHeight: '85vh',
                overflow: 'auto', animation: 'slideUp 0.3s ease-out'
            }}>
                {/* Header */}
                <div style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    padding: '18px 24px', borderBottom: '1px solid var(--border)'
                }}>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>{title}</h3>
                    <button onClick={onClose} style={{
                        background: 'none', border: 'none', cursor: 'pointer',
                        color: 'var(--text-muted)', padding: 4, borderRadius: 6,
                        transition: 'color 0.2s'
                    }}>
                        <XMarkIcon style={{ width: 22, height: 22 }} />
                    </button>
                </div>

                {/* Body */}
                <div style={{ padding: '20px 24px' }}>
                    {children}
                </div>
            </div>
        </div>
    );
}
