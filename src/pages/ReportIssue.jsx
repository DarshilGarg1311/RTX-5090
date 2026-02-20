import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { complaintsAPI } from '../services/api';
import { useToast } from '../components/Toast';
import Modal from '../components/Modal';
import PriorityBadge from '../components/PriorityBadge';
import {
    CameraIcon, MapPinIcon, DocumentTextIcon,
    SparklesIcon, CheckCircleIcon
} from '@heroicons/react/24/outline';

// Fix Leaflet marker icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

function LocationPicker({ position, setPosition }) {
    useMapEvents({
        click(e) {
            setPosition([e.latlng.lat, e.latlng.lng]);
        }
    });
    return position ? <Marker position={position} /> : null;
}

export default function ReportIssue() {
    const [form, setForm] = useState({ description: '' });
    const [image, setImage] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [position, setPosition] = useState(null);
    const [loading, setLoading] = useState(false);
    const [aiResult, setAiResult] = useState(null);
    const [showSuccess, setShowSuccess] = useState(false);
    const [complaintId, setComplaintId] = useState(null);
    const fileRef = useRef();
    const toast = useToast();
    const navigate = useNavigate();

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImage(file);
            setImagePreview(URL.createObjectURL(file));
        }
    };

    const handleGetLocation = () => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    setPosition([pos.coords.latitude, pos.coords.longitude]);
                    toast.success('Location detected!');
                },
                () => toast.error('Could not get your location. Click on the map instead.')
            );
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.description) { toast.error('Please describe the issue'); return; }
        if (!position) { toast.error('Please select a location on the map'); return; }

        setLoading(true);
        try {
            const formData = new FormData();
            formData.append('description', form.description);
            formData.append('latitude', position[0]);
            formData.append('longitude', position[1]);
            if (image) formData.append('image', image);

            const res = await complaintsAPI.create(formData);
            setAiResult(res.data.ai);
            setComplaintId(res.data.complaint.id);
            setShowSuccess(true);
            toast.success('Complaint submitted successfully!');
        } catch (err) {
            toast.error(err.response?.data?.error || 'Failed to submit complaint');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="page-wrapper">
            <div className="container" style={{ maxWidth: 800, padding: '40px 20px' }}>
                <div className="animate-slide-up">
                    <h1 className="section-title" style={{ marginBottom: 8 }}>Report an Issue</h1>
                    <p style={{ color: 'var(--text-muted)', marginBottom: 32 }}>
                        Submit a community issue and let AI analyze it automatically.
                    </p>
                </div>

                <form onSubmit={handleSubmit}>
                    {/* Image Upload */}
                    <div className="glass-card animate-fade-in" style={{ padding: 24, marginBottom: 20 }}>
                        <label className="input-label" style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 12 }}>
                            <CameraIcon style={{ width: 18, height: 18 }} /> Upload Image
                        </label>

                        <div
                            onClick={() => fileRef.current?.click()}
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={(e) => {
                                e.preventDefault();
                                const file = e.dataTransfer.files[0];
                                if (file) { setImage(file); setImagePreview(URL.createObjectURL(file)); }
                            }}
                            style={{
                                border: '2px dashed var(--border)', borderRadius: 12,
                                padding: imagePreview ? 0 : '40px 20px', textAlign: 'center',
                                cursor: 'pointer', overflow: 'hidden',
                                transition: 'border-color 0.3s',
                                minHeight: imagePreview ? 'auto' : 160
                            }}
                        >
                            {imagePreview ? (
                                <img src={imagePreview} alt="Preview"
                                    style={{ width: '100%', maxHeight: 300, objectFit: 'cover', borderRadius: 10 }} />
                            ) : (
                                <>
                                    <CameraIcon style={{ width: 40, height: 40, color: 'var(--text-muted)', marginBottom: 10 }} />
                                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                                        Click or drag & drop an image here
                                    </p>
                                    <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: 4 }}>
                                        JPG, PNG, GIF, WEBP · Max 10MB
                                    </p>
                                </>
                            )}
                        </div>
                        <input ref={fileRef} type="file" accept="image/*"
                            onChange={handleImageChange} style={{ display: 'none' }} />
                    </div>

                    {/* Description */}
                    <div className="glass-card animate-fade-in" style={{ padding: 24, marginBottom: 20 }}>
                        <label className="input-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <DocumentTextIcon style={{ width: 18, height: 18 }} /> Description *
                        </label>
                        <textarea className="input-field"
                            placeholder="Describe the issue in detail... (e.g., 'Large pothole on main road causing accidents, very dangerous for commuters')"
                            rows={4}
                            value={form.description}
                            onChange={e => setForm({ ...form, description: e.target.value })}
                        />
                    </div>

                    {/* Location */}
                    <div className="glass-card animate-fade-in" style={{ padding: 24, marginBottom: 24 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                            <label className="input-label" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 6 }}>
                                <MapPinIcon style={{ width: 18, height: 18 }} /> Location *
                            </label>
                            <button type="button" onClick={handleGetLocation} className="btn-secondary"
                                style={{ padding: '6px 14px', fontSize: '0.8rem' }}>
                                📍 Use My Location
                            </button>
                        </div>

                        <div style={{ borderRadius: 12, overflow: 'hidden', height: 280 }}>
                            <MapContainer
                                center={position || [26.85, 75.80]}
                                zoom={13}
                                style={{ height: '100%', width: '100%' }}
                            >
                                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                    attribution='&copy; OpenStreetMap contributors' />
                                <LocationPicker position={position} setPosition={setPosition} />
                            </MapContainer>
                        </div>

                        {position && (
                            <p style={{ marginTop: 8, fontSize: '0.8rem', color: 'var(--accent)' }}>
                                📍 {position[0].toFixed(6)}, {position[1].toFixed(6)}
                            </p>
                        )}
                    </div>

                    <button type="submit" className="btn-primary"
                        disabled={loading}
                        style={{
                            width: '100%', justifyContent: 'center', padding: '16px',
                            fontSize: '1.05rem', opacity: loading ? 0.7 : 1
                        }}>
                        {loading ? (
                            <>
                                <SparklesIcon style={{ width: 20, height: 20, animation: 'spin 1s linear infinite' }} />
                                AI is analyzing your complaint...
                            </>
                        ) : (
                            <>
                                <SparklesIcon style={{ width: 20, height: 20 }} />
                                Submit & Analyze with AI
                            </>
                        )}
                    </button>
                </form>
            </div>

            {/* Success Modal with AI Results */}
            <Modal isOpen={showSuccess} onClose={() => { setShowSuccess(false); navigate('/track'); }}
                title="✅ Complaint Submitted">
                <div style={{ textAlign: 'center' }}>
                    <CheckCircleIcon style={{ width: 56, height: 56, color: 'var(--accent-green)', margin: '0 auto 16px' }} />
                    <p style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: 4 }}>Complaint #{complaintId}</p>
                    <p style={{ color: 'var(--text-muted)', marginBottom: 24, fontSize: '0.9rem' }}>
                        Your complaint has been analyzed and routed.
                    </p>

                    {aiResult && (
                        <div style={{
                            background: 'var(--bg-dark)', borderRadius: 12, padding: 20,
                            textAlign: 'left', border: '1px solid var(--border)'
                        }}>
                            <h4 style={{
                                fontSize: '0.8rem', fontWeight: 700, color: 'var(--primary-light)',
                                letterSpacing: '0.1em', marginBottom: 16
                            }}>🧠 AI ANALYSIS</h4>

                            <div style={{ display: 'grid', gap: 12 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Category</span>
                                    <span style={{
                                        padding: '4px 12px', borderRadius: 8, fontSize: '0.85rem',
                                        background: 'rgba(37, 99, 235, 0.15)', color: 'var(--primary-light)', fontWeight: 600
                                    }}>{aiResult.classification?.category}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Confidence</span>
                                    <span style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: '0.9rem' }}>
                                        {aiResult.classification?.confidence}%
                                    </span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Urgency</span>
                                    <span style={{
                                        padding: '4px 12px', borderRadius: 8, fontSize: '0.85rem',
                                        background: aiResult.urgency?.level === 'critical' ? 'rgba(239,68,68,0.15)' :
                                            aiResult.urgency?.level === 'high' ? 'rgba(245,158,11,0.15)' : 'rgba(16,185,129,0.15)',
                                        color: aiResult.urgency?.level === 'critical' ? '#fca5a5' :
                                            aiResult.urgency?.level === 'high' ? '#fbbf24' : '#6ee7b7',
                                        fontWeight: 600, textTransform: 'uppercase'
                                    }}>{aiResult.urgency?.level} ({aiResult.urgency?.urgencyScore})</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Priority</span>
                                    <PriorityBadge score={aiResult.priority} />
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Routed To</span>
                                    <span style={{ color: 'var(--accent)', fontWeight: 600, fontSize: '0.85rem' }}>
                                        {aiResult.routing?.department_name}
                                    </span>
                                </div>
                                {aiResult.duplicateCheck?.isDuplicate && (
                                    <div style={{
                                        padding: 10, borderRadius: 8, marginTop: 4,
                                        background: 'rgba(245, 158, 11, 0.1)', border: '1px solid rgba(245, 158, 11, 0.2)',
                                        fontSize: '0.85rem', color: '#fbbf24'
                                    }}>
                                        ⚠️ Possible duplicate of complaint #{aiResult.duplicateCheck.duplicateOf}
                                        ({aiResult.duplicateCheck.similarity}% match)
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    <button onClick={() => { setShowSuccess(false); navigate('/track'); }}
                        className="btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: 20 }}>
                        Track My Complaints
                    </button>
                </div>
            </Modal>
        </div>
    );
}
