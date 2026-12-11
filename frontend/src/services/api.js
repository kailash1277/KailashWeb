const rawBase = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');
const API_BASE = rawBase
  ? (rawBase.endsWith('/api') ? rawBase : `${rawBase}/api`)
  : '/api';

function buildApiError(message, { status = 0, isConnectionError = false } = {}) {
  const error = new Error(message);
  error.status = status;
  error.isConnectionError = isConnectionError;
  return error;
}

async function request(endpoint, options = {}) {
  const token = localStorage.getItem('oorum_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...options.headers
  };

  const config = {
    ...options,
    headers
  };

  let response;
  try {
    response = await fetch(`${API_BASE}${endpoint}`, config);
  } catch (err) {
    console.error(`Network error on ${endpoint}:`, err?.message || err);
    throw buildApiError(
      'Unable to reach the backend server. Please verify the API service is running and try again.',
      { status: 0, isConnectionError: true }
    );
  }

  // Handle 401 Unauthorized
  if (response.status === 401) {
    localStorage.removeItem('oorum_token');
    localStorage.removeItem('oorum_user');
    if (!window.location.pathname.includes('/login')) {
      window.dispatchEvent(new Event('oorum_auth_logout'));
    }
  }

  const data = await response.json().catch(() => null);

  if (response.status === 502 || response.status === 503 || response.status === 504) {
    const detail = data?.detail || `Backend server unavailable (HTTP ${response.status} ${response.statusText || 'Bad Gateway'}). Please ensure the API server is running.`;
    throw buildApiError(detail, { status: response.status, isConnectionError: true });
  }

  if (!response.ok) {
    let errorMsg = response.statusText || 'An error occurred';
    if (typeof data?.detail === 'string') {
      errorMsg = data.detail;
    } else if (Array.isArray(data?.detail) && data.detail.length > 0) {
      errorMsg = data.detail.map((item) => item?.msg || JSON.stringify(item)).join('; ');
    }
    throw buildApiError(errorMsg, { status: response.status });
  }

  return data;
}

export const api = {
  // System Health
  healthCheck: () => request('/health'),

  // Auth
  donorLogin: (data) => request('/auth/donor/login', { method: 'POST', body: JSON.stringify(data) }),
  donorRegister: (data) => request('/auth/donor/register', { method: 'POST', body: JSON.stringify(data) }),
  hospitalLogin: (data) => request('/auth/hospital/login', { method: 'POST', body: JSON.stringify(data) }),
  hospitalRegister: (data) => request('/auth/hospital/register', { method: 'POST', body: JSON.stringify(data) }),
  adminLogin: (data) => request('/auth/admin/login', { method: 'POST', body: JSON.stringify(data) }),
  changePassword: (data) => request('/auth/change-password', { method: 'POST', body: JSON.stringify(data) }),
  resetPassword: (data) => request('/auth/reset-password', { method: 'POST', body: JSON.stringify(data) }),
  getMe: () => request('/auth/me'),

  // Donor
  getDonorProfile: () => request('/donor/profile'),
  updateDonorProfile: (data) => request('/donor/profile', { method: 'PUT', body: JSON.stringify(data) }),
  getDonorAvailability: () => request('/donor/availability'),
  updateDonorAvailability: (isAvailable) => request('/donor/availability', { method: 'PUT', body: JSON.stringify({ is_available: isAvailable }) }),
  getDonorRequests: (params = '') => request(`/donor/requests${params}`),
  createDonorBloodRequest: (data) => request('/donor/requests', { method: 'POST', body: JSON.stringify(data) }),
  getDonorRequestDetail: (id) => request(`/donor/requests/${id}`),
  respondToRequest: (id, status) => request(`/donor/requests/${id}/respond`, { method: 'POST', body: JSON.stringify({ status }) }),
  getDonorContactRequests: () => request('/donor/contact-requests'),
  decideContactRequest: (id, status) => request(`/donor/contact-requests/${id}/decision`, { method: 'POST', body: JSON.stringify({ status }) }),
  getDonorHistory: () => request('/donor/history'),
  getDonorImpact: () => request('/donor/impact'),

  // Hospital
  getHospitalProfile: () => request('/hospital/profile'),
  getHospitalStats: () => request('/hospital/stats'),
  createBloodRequest: (data) => request('/hospital/requests', { method: 'POST', body: JSON.stringify(data) }),
  getHospitalRequests: (statusFilter) => request(`/hospital/requests${statusFilter ? `?status_filter=${statusFilter}` : ''}`),
  getHospitalRequestDetail: (id) => request(`/hospital/requests/${id}`),
  getHospitalMatches: (id) => request(`/hospital/requests/${id}/matches`),
  requestDonorContact: (requestId, donorId) => request(`/hospital/requests/${requestId}/contact/${donorId}`, { method: 'POST' }),
  closeBloodRequest: (id) => request(`/hospital/requests/${id}/close`, { method: 'POST' }),
  updateBloodRequestStatus: (id, data) => request(`/hospital/requests/${id}/status`, { method: 'PUT', body: JSON.stringify(data) }),

  // Notifications
  getNotifications: () => request('/notifications'),
  markNotificationRead: (id) => request(`/notifications/${id}/read`, { method: 'PUT' }),
  markAllNotificationsRead: () => request('/notifications/read-all', { method: 'PUT' }),

  // Admin
  getAdminStats: () => request('/admin/stats'),
  getAdminHospitals: (filter) => request(`/admin/hospitals${filter ? `?status_filter=${filter}` : ''}`),
  verifyHospital: (id) => request(`/admin/hospitals/${id}/verify`, { method: 'POST' }),
  rejectHospital: (id, reason) => request(`/admin/hospitals/${id}/reject`, { method: 'POST', body: JSON.stringify({ status: 'REJECTED', reason }) }),
  getAdminDonors: () => request('/admin/donors'),
  getAdminRequests: () => request('/admin/requests'),
  getAdminAuditLogs: () => request('/admin/audit')
};
