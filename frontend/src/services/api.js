import axios from 'axios';

/** Same-origin in Vite dev (proxy → backend). Override with VITE_API_URL when API is elsewhere. */
const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || '/api',
});

function shouldSendJsonBody(data) {
    if (data == null) return false;
    if (typeof data !== 'object') return false;
    if (data instanceof FormData) return false;
    if (typeof URLSearchParams !== 'undefined' && data instanceof URLSearchParams) return false;
    if (typeof Blob !== 'undefined' && data instanceof Blob) return false;
    if (typeof ArrayBuffer !== 'undefined' && data instanceof ArrayBuffer) return false;
    return true;
}

// Add a request interceptor to include the JWT token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        if (shouldSendJsonBody(config.data)) {
            config.headers['Content-Type'] = 'application/json';
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export default api;
