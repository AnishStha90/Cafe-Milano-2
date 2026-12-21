import api from './api';

export const publicService = {
  products: (params) => api.get('/products', { params }).then((r) => r.data.products),
  product: (slug) => api.get(`/products/${encodeURIComponent(slug)}`).then((r) => r.data),
  gallery: (params) => api.get('/gallery', { params }).then((r) => r.data.items),
  content: () => api.get('/content').then((r) => r.data.content),
  submitEnquiry: (payload) => api.post('/enquiries', payload).then((r) => r.data),
  subscribe: (payload) => api.post('/newsletter', payload).then((r) => r.data),
  notifyLaunch: (payload) => api.post('/launch-notifications', payload).then((r) => r.data),
};
