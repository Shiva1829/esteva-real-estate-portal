import api from './axios';

// ---- Auth ----
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  requestOTP: (mobile) => api.post('/auth/otp/request', { mobile }),
  verifyOTP: (data) => api.post('/auth/otp/verify', data),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token, password) => api.patch(`/auth/reset-password/${token}`, { password }),
  me: () => api.get('/auth/me'),
  logout: () => api.post('/auth/logout'),
};

// ---- Properties ----
export const propertyAPI = {
  list: (params) => api.get('/properties', { params }),
  homeSections: () => api.get('/properties/home/sections'),
  getBySlug: (slug) => api.get(`/properties/${slug}`),
  getById: (id) => api.get(`/properties/id/${id}`),
  myListings: (params) => api.get('/properties/user/my-listings', { params }),
  create: (formData) => api.post('/properties', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id, formData) => api.put(`/properties/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  remove: (id) => api.delete(`/properties/${id}`),
  markStatus: (id, status) => api.patch(`/properties/${id}/status`, { status }),
  pending: (params) => api.get('/properties/admin/pending', { params }),
  review: (id, decision, rejectionReason) => api.patch(`/properties/admin/${id}/review`, { decision, rejectionReason }),
  updateFlags: (id, flags) => api.patch(`/properties/admin/${id}/flags`, flags),
};

// ---- Users ----
export const userAPI = {
  agents: (params) => api.get('/users/agents', { params }),
  builders: () => api.get('/users/builders'),
  updateProfile: (formData) => api.put('/users/me/profile', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  changePassword: (data) => api.patch('/users/me/password', data),
  list: (params) => api.get('/users', { params }),
  get: (id) => api.get(`/users/${id}`),
  create: (data) => api.post('/users', data),
  update: (id, data) => api.put(`/users/${id}`, data),
  remove: (id) => api.delete(`/users/${id}`),
  toggleActivation: (id) => api.patch(`/users/${id}/activation`),
  verify: (id) => api.patch(`/users/${id}/verify`),
};

// ---- Leads ----
export const leadAPI = {
  create: (data) => api.post('/leads', data),
  myLeads: (params) => api.get('/leads/my-leads', { params }),
  update: (id, data) => api.patch(`/leads/${id}`, data),
  all: (params) => api.get('/leads', { params }),
};

// ---- Wishlist ----
export const wishlistAPI = {
  list: () => api.get('/wishlist'),
  add: (propertyId) => api.post(`/wishlist/${propertyId}`),
  remove: (propertyId) => api.delete(`/wishlist/${propertyId}`),
};

// ---- Packages ----
export const packageAPI = {
  list: () => api.get('/packages'),
  adminList: () => api.get('/packages/admin'),
  create: (data) => api.post('/packages', data),
  update: (id, data) => api.put(`/packages/${id}`, data),
  remove: (id) => api.delete(`/packages/${id}`),
  subscribe: (id) => api.post(`/packages/${id}/subscribe`),
};

// ---- Reviews ----
export const reviewAPI = {
  list: (params) => api.get('/reviews', { params }),
  create: (data) => api.post('/reviews', data),
  remove: (id) => api.delete(`/reviews/${id}`),
};

// ---- Dashboard ----
export const dashboardAPI = {
  me: () => api.get('/dashboard/me'),
  admin: () => api.get('/dashboard/admin'),
  exportReport: (type) => api.get('/dashboard/reports/export', { params: { type }, responseType: 'blob' }),
};

// ---- CMS ----
export const cmsAPI = {
  getPage: (slug) => api.get(`/cms/pages/${slug}`),
  upsertPage: (slug, data) => api.put(`/cms/pages/${slug}`, data),
  blogList: () => api.get('/cms/blog'),
  blogPost: (slug) => api.get(`/cms/blog/${slug}`),
  faqs: () => api.get('/cms/faq'),
};

// ---- Ads ----
export const adAPI = {
  active: (placement) => api.get('/ads', { params: { placement } }),
  adminAll: () => api.get('/ads/admin/all'),
  create: (formData) => api.post('/ads', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id, data) => api.put(`/ads/${id}`, data),
  remove: (id) => api.delete(`/ads/${id}`),
};

// ---- Notifications ----
export const notificationAPI = {
  list: () => api.get('/notifications'),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch('/notifications/read-all'),
};
