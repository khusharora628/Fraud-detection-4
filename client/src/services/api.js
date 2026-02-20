import axios from 'axios';

const API_BASE = '/api';

const api = axios.create({
    baseURL: API_BASE,
    headers: { 'Content-Type': 'application/json' }
});

// JWT interceptor
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('fpd_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;
        if (error.response?.status === 401 && error.response?.data?.code === 'TOKEN_EXPIRED' && !originalRequest._retry) {
            originalRequest._retry = true;
            try {
                const refreshToken = localStorage.getItem('fpd_refresh_token');
                const { data } = await axios.post(`${API_BASE}/auth/refresh-token`, { refreshToken });
                localStorage.setItem('fpd_token', data.data.token);
                localStorage.setItem('fpd_refresh_token', data.data.refreshToken);
                originalRequest.headers.Authorization = `Bearer ${data.data.token}`;
                return api(originalRequest);
            } catch (refreshError) {
                localStorage.clear();
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

// Auth
export const login = (email, password) => api.post('/auth/login', { email, password });
export const register = (data) => api.post('/auth/register', data);
export const verifyOtp = (userId, otp) => api.post('/auth/verify-otp', { userId, otp });
export const getMe = () => api.get('/auth/me');

// Profiles
export const getProfiles = (params) => api.get('/profiles', { params });
export const getProfile = (id) => api.get(`/profiles/${id}`);
export const scanProfile = (data) => api.post('/profiles/scan', data);
export const bulkScan = (formData) => api.post('/profiles/bulk-scan', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
});
export const flagProfile = (id, status) => api.put(`/profiles/${id}/flag`, { status });
export const addNote = (id, text) => api.put(`/profiles/${id}/notes`, { text });

// Dashboard
export const getDashboardStats = () => api.get('/dashboard/stats');

// Alerts
export const getAlerts = (params) => api.get('/alerts', { params });
export const markAlertRead = (id) => api.put(`/alerts/${id}/read`);
export const markAllRead = () => api.put('/alerts/read-all');

// Settings
export const getSettings = () => api.get('/settings');
export const updateSettings = (data) => api.put('/settings', data);
export const getTeamMembers = () => api.get('/settings/users');
export const updateUserRole = (id, role) => api.put(`/settings/users/${id}/role`, { role });

export default api;
