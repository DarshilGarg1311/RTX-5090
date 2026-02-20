export default function Loader({ text = 'Loading...' }) {
    return (
        <div style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center',
            justifyContent: 'center', padding: '60px 20px', gap: 16
        }}>
            <div style={{
                width: 40, height: 40, borderRadius: '50%',
                border: '3px solid var(--border)',
                borderTopColor: 'var(--primary)',
                animation: 'spin 0.8s linear infinite'
            }} />
            <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{text}</span>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
    );
}
