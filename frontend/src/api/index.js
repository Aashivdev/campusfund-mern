import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
});

// Attach token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auto-refresh on 401
API.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && error.response?.data?.code === 'TOKEN_EXPIRED' && !original._retry) {
      original._retry = true;
      try {
        const refreshToken = localStorage.getItem('refreshToken');
        const { data } = await axios.post(`${import.meta.env.VITE_API_URL}/auth/refresh`, { refreshToken });
        localStorage.setItem('accessToken', data.data.accessToken);
        original.headers.Authorization = `Bearer ${data.data.accessToken}`;
        return API(original);
      } catch {
        localStorage.clear();
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth
export const authAPI = {
  register: (d) => API.post('/auth/register', d),
  login: (d) => API.post('/auth/login', d),
  logout: (d) => API.post('/auth/logout', d),
  getMe: () => API.get('/auth/me'),
  updateProfile: (d) => API.put('/auth/profile', d),
  changePassword: (d) => API.put('/auth/change-password', d),
};

// Campaigns
export const campaignAPI = {
  getAll: (p) => API.get('/campaigns', { params: p }),
  getMy: () => API.get('/campaigns/my'),
  getOne: (id) => API.get(`/campaigns/${id}`),
  create: (d) => API.post('/campaigns', d),
  update: (id, d) => API.put(`/campaigns/${id}`, d),
  submit: (id) => API.put(`/campaigns/${id}/submit`),
  delete: (id) => API.delete(`/campaigns/${id}`),
  postUpdate: (id, d) => API.post(`/campaigns/${id}/updates`, d),
  getUpdates: (id) => API.get(`/campaigns/${id}/updates`),
  getContributors: (id) => API.get(`/campaigns/${id}/contributors`),
  getComments: (id) => API.get(`/campaigns/${id}/comments`),
  addComment: (id, d) => API.post(`/campaigns/${id}/comments`, d),
  deleteComment: (id, cid) => API.delete(`/campaigns/${id}/comments/${cid}`),
  requestWithdrawal: (id) => API.post(`/campaigns/${id}/withdraw`),
};

// Donations
export const donationAPI = {
  donate: (d) => API.post('/donations', d),
  getMyDonations: (p) => API.get('/donations', { params: p }),
  getOne: (id) => API.get(`/donations/${id}`),
  getSupportedCampaigns: () => API.get('/donations/campaigns'),
};

// Admin
export const adminAPI = {
  getAnalytics: () => API.get('/admin/analytics'),
  getPending: () => API.get('/admin/campaigns/pending'),
  getAllCampaigns: (p) => API.get('/admin/campaigns', { params: p }),
  approveCampaign: (id) => API.put(`/admin/campaigns/${id}/approve`),
  rejectCampaign: (id, d) => API.put(`/admin/campaigns/${id}/reject`, d),
  handleWithdrawal: (id, d) => API.put(`/admin/campaigns/${id}/withdrawal`, d),
  getAllUsers: (p) => API.get('/admin/users', { params: p }),
  updateUser: (id, d) => API.put(`/admin/users/${id}`, d),
  getTransactions: (p) => API.get('/admin/transactions', { params: p }),
  getAuditLogs: (p) => API.get('/admin/audit-logs', { params: p }),
};

// Notifications
export const notificationAPI = {
  getAll: (p) => API.get('/notifications', { params: p }),
  markRead: (id) => API.put(`/notifications/${id}/read`),
  markAllRead: () => API.put('/notifications/read-all'),
};

export default API;
