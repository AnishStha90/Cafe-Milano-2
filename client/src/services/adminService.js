import api from './api';

const d = (r) => r.data;

export const authService = {
  login: (email, password) => api.post('/auth/login', { email, password }).then(d),
  logout: () => api.post('/auth/logout').then(d),
  me: () => api.get('/auth/me').then(d),
  changePassword: (payload) => api.patch('/auth/password', payload).then(d),
};

export const adminService = {
  overview: () => api.get('/admin/overview').then(d),
  upload: (file) => {
    const form = new FormData();
    form.append('image', file);
    return api.post('/admin/uploads', form).then(d);
  },
  products: {
    list: (params) => api.get('/admin/products', { params }).then(d),
    create: (data) => api.post('/admin/products', data).then(d),
    update: (id, data) => api.patch(`/admin/products/${id}`, data).then(d),
    remove: (id) => api.delete(`/admin/products/${id}`).then(d),
  },
  gallery: {
    list: (params) => api.get('/admin/gallery', { params }).then(d),
    create: (data) => api.post('/admin/gallery', data).then(d),
    update: (id, data) => api.patch(`/admin/gallery/${id}`, data).then(d),
    remove: (id) => api.delete(`/admin/gallery/${id}`).then(d),
  },
  enquiries: {
    list: (type, params) => api.get(`/admin/enquiries/${type}`, { params }).then(d),
    update: (type, id, data) => api.patch(`/admin/enquiries/${type}/${id}`, data).then(d),
    remove: (type, id) => api.delete(`/admin/enquiries/${type}/${id}`).then(d),
    exportUrl: (type) => `${api.defaults.baseURL}/admin/enquiries/${type}/export`,
  },
  subscribers: {
    list: (list, params) => api.get(`/admin/subscribers/${list}`, { params }).then(d),
    update: (list, id, data) => api.patch(`/admin/subscribers/${list}/${id}`, data).then(d),
    remove: (list, id) => api.delete(`/admin/subscribers/${list}/${id}`).then(d),
    exportUrl: (list) => `${api.defaults.baseURL}/admin/subscribers/${list}/export`,
  },
  content: {
    list: () => api.get('/admin/content').then(d),
    save: (key, data, label) => api.put(`/admin/content/${key}`, { data, label }).then(d),
  },
};
