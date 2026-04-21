import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3300/api';

const api = axios.create({
    baseURL: BASE_URL,
    headers: { 'Content-Type': 'application/json' },
});

// Attach token on every request
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

// Global error handling
api.interceptors.response.use(
    (res) => res,
    (err) => {
        if (err.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(err);
    }
);

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const authAPI = {
    login: (data) => api.post('/login', data),
    register: (data) => api.post('/register', data),
    getProfile: () => api.get('/profile'),
    updateProfile: (data) => api.put('/profile', data),
    changePassword: (data) => api.put('/profile/password', data),
};

// ─── Projects ─────────────────────────────────────────────────────────────────
export const projectAPI = {
    getAll: (params) => api.get('/projects', { params }),
    getById: (id) => api.get(`/projects/${id}`),
    create: (data) => api.post('/projects', data),
    update: (id, data) => api.put(`/projects/${id}`, data),
    delete: (id) => api.delete(`/projects/${id}`),
};

// ─── Users ────────────────────────────────────────────────────────────────────
export const userAPI = {
    getAll: () => api.get('/users'),
    search: (query) => api.get('/users/search', { params: { q: query } }),
};

// ─── Project Members ──────────────────────────────────────────────────────────
export const memberAPI = {
    getMembers: (projectId) => api.get(`/projects/${projectId}/members`),
    addMember: (projectId, data) => api.post(`/projects/${projectId}/members`, data),
    removeMember: (projectId, userId) => api.delete(`/projects/${projectId}/members/${userId}`),
    getSharedProjects: () => api.get('/projects/shared/list'),
};

// ─── Tasks ────────────────────────────────────────────────────────────────────
export const taskAPI = {
    getAll: (params) => api.get('/tasks', { params }),
    getById: (id) => api.get(`/tasks/${id}`),
    create: (data) => api.post('/tasks', data),
    update: (id, data) => api.put(`/tasks/${id}`, data),
    delete: (id) => api.delete(`/tasks/${id}`),
    assign: (taskId, data) => api.put(`/tasks/${taskId}/assign`, data),
    unassign: (taskId) => api.put(`/tasks/${taskId}/unassign`),
};

// ─── Comments ─────────────────────────────────────────────────────────────────
export const commentAPI = {
    getProjectComments: (projectId) => api.get(`/projects/${projectId}/comments`),
    getTaskComments: (taskId) => api.get(`/tasks/${taskId}/comments`),
    addProjectComment: (projectId, data) => api.post(`/projects/${projectId}/comments`, data),
    addTaskComment: (taskId, data) => api.post(`/tasks/${taskId}/comments`, data),
    updateComment: (commentId, data) => api.put(`/comments/${commentId}`, data),
    deleteComment: (commentId) => api.delete(`/comments/${commentId}`),
};

// ─── Notifications ────────────────────────────────────────────────────────────
export const notificationAPI = {
    getAll: (params) => api.get('/notifications', { params }),
    getUnreadCount: () => api.get('/notifications/unread/count'),
    markAsRead: (id) => api.put(`/notifications/${id}/read`),
    markAllAsRead: () => api.put('/notifications/read-all'),
    delete: (id) => api.delete(`/notifications/${id}`),
    respond: (id, action) => api.post(`/notifications/${id}/respond`, { action }),
};

// ─── Activity Logs ────────────────────────────────────────────────────────────
export const activityLogAPI = {
    getByProject: (projectId, limit) => api.get(`/projects/${projectId}/activity-logs`, { params: { limit } }),
};

export default api;
