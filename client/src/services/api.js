import axios from 'axios';

const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL || ''}/api`,
  withCredentials: true,
  timeout: 15000,
});

// Normalises API errors into { message, errors } so forms can show field errors.
export function getApiError(err) {
  if (err?.response?.data) {
    const { message, errors } = err.response.data;
    return { status: err.response.status, message: message || 'Something went wrong', errors: errors || {} };
  }
  if (err?.code === 'ECONNABORTED') return { status: 0, message: 'The request timed out. Please try again.', errors: {} };
  return { status: 0, message: 'We could not reach the server. Check your connection and try again.', errors: {} };
}

export function assetUrl(path) {
  if (!path) return '';
  if (/^https?:\/\//.test(path) || path.startsWith('data:')) return path;
  if (path.startsWith('/uploads')) return `${import.meta.env.VITE_API_URL || ''}${path}`;
  return path;
}

export default api;
