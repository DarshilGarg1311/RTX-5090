import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import { analyticsAPI } from '../services/api';
import Loader from '../components/Loader';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';

function getColor(priority) {
    if (priority >= 67) return '#ef4444';
    if (priority >= 34) return '#f59e0b';
    return '#10b981';
}

export default function MapView() {
    const [points, setPoints] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        analyticsAPI.getHeatmap()
            .then(res => setPoints(res.data.points))
            .catch(() => { })
            .finally(() => setLoading(false));
    }, []);

    if (loading) return <div className="page-wrapper"><Loader text="Loading map data..." /></div>;

    const center = points.length > 0
        ? [points.reduce((s, p) => s + p.latitude, 0) / points.length,
        points.reduce((s, p) => s + p.longitude, 0) / points.length]
        : [26.85, 75.80];

    return (
        <div className="page-wrapper">
            <div className="container" style={{ padding: '40px 20px' }}>
                <div className="animate-slide-up" style={{ marginBottom: 24 }}>
                    <h1 className="section-title">Map View</h1>
                    <p style={{ color: 'var(--text-muted)', marginTop: 4 }}>
                        {points.length} complaints plotted · Color-coded by priority
                    </p>
                </div>

                {/* Legend */}
                <div style={{
                    display: 'flex', gap: 20, marginBottom: 16,
                    fontSize: '0.85rem', color: 'var(--text-secondary)'
                }}>
                    {[
                        { color: '#10b981', label: 'Low Priority (0-33)' },
                        { color: '#f59e0b', label: 'Medium (34-66)' },
                        { color: '#ef4444', label: 'High Priority (67-100)' },
                    ].map(l => (
                        <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <span style={{
                                width: 12, height: 12, borderRadius: '50%', background: l.color, display: 'inline-block'
                            }} />
                            {l.label}
                        </div>
                    ))}
                </div>

                <div className="glass-card" style={{ overflow: 'hidden', padding: 0 }}>
                    <MapContainer center={center} zoom={12}
                        style={{ height: 'calc(100vh - 280px)', minHeight: 400, width: '100%' }}>
                        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                            attribution='&copy; OpenStreetMap contributors' />
                        {points.map(p => (
                            <CircleMarker key={p.id}
                                center={[p.latitude, p.longitude]}
                                radius={8 + (p.ai_priority / 20)}
                                pathOptions={{
                                    color: getColor(p.ai_priority),
                                    fillColor: getColor(p.ai_priority),
                                    fillOpacity: 0.6,
                                    weight: 2
                                }}>
                                <Popup>
                                    <div style={{ minWidth: 200 }}>
                                        <p style={{ fontWeight: 600, fontSize: '0.95rem', marginBottom: 8 }}>
                                            {p.ai_category}
                                        </p>
                                        <div style={{ display: 'flex', gap: 8, marginBottom: 6 }}>
                                            <StatusBadge status={p.status} />
                                            <PriorityBadge score={p.ai_priority} />
                                        </div>
                                        <p style={{ fontSize: '0.8rem', color: '#64748b' }}>
                                            ID: #{p.id}
                                        </p>
                                    </div>
                                </Popup>
                            </CircleMarker>
                        ))}
                    </MapContainer>
                </div>
            </div>
        </div>
    );
}
