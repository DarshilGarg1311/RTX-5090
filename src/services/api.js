import axios from 'axios';

const api = axios.create({
    baseURL: '/api',
    headers: { 'Content-Type': 'application/json' }
});

// JWT interceptor
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('civictrack_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Response interceptor for auth errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401 || error.response?.status === 403) {
            // Token expired or invalid
            if (error.response?.data?.error === 'Invalid or expired token') {
                localStorage.removeItem('civictrack_token');
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

// ============ AUTH ============
export const authAPI = {
    register: (data) => api.post('/auth/register', data),
    login: (data) => api.post('/auth/login', data),
    getMe: () => api.get('/auth/me'),
    getDepartments: () => api.get('/auth/departments'),
};

// ============ COMPLAINTS ============
export const complaintsAPI = {
    create: (formData) => api.post('/complaints', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }),
    getAll: (params) => api.get('/complaints', { params }),
    getById: (id) => api.get(`/complaints/${id}`),
    getMyComplaints: () => api.get('/complaints/user/me'),
    upvote: (id) => api.post(`/complaints/${id}/upvote`),
};

// ============ ADMIN ============
export const adminAPI = {
    getComplaints: (params) => api.get('/admin/complaints', { params }),
    updateStatus: (id, status) => api.put(`/admin/complaints/${id}/status`, { status }),
    resolve: (id, formData) => api.post(`/admin/complaints/${id}/resolve`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }),
};

// ============ ANALYTICS ============
export const analyticsAPI = {
    getOverview: () => api.get('/analytics/overview'),
    getByDepartment: () => api.get('/analytics/by-department'),
    getHeatmap: () => api.get('/analytics/heatmap'),
    getTrends: () => api.get('/analytics/trends'),
};

export default api;
