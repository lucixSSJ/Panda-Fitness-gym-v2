import axios from 'axios';
import { clearSession } from '../utils/auth';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000/api',
    headers: {
        'Content-Type': 'application/json'
    }
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('panda_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    if (config.data instanceof FormData) {
        delete config.headers['Content-Type'];
    }
    return config;
});

api.interceptors.response.use(
    (response) => {
        // Desenvuelve el envelope estándar { success: true, data: ... }
        if (response.data && response.data.success === true && response.data.data !== undefined) {
            const payload = response.data.data;
            response.data =
                payload && typeof payload === 'object' && !Array.isArray(payload)
                    ? { success: true, ok: true, ...payload }
                    : { success: true, ok: true, data: payload };
        }
        return response;
    },
    (error) => {
        const status = error.response?.status;
        const requestUrl = error.config?.url || '';

        if (status === 401 && !requestUrl.includes('/auth/login')) {
            clearSession();
        }

        const apiError = error.response?.data?.error;
        const message =
            apiError?.message ||
            error.response?.data?.mensaje ||
            (error.code === 'ERR_NETWORK'
                ? 'No se pudo conectar con el servidor. Verifica que el backend esté activo.'
                : 'Ocurrió un error inesperado al comunicarse con el servidor.');

        error.userMessage = message;
        error.errorCode = apiError?.code || 'UNKNOWN_ERROR';
        return Promise.reject(error);
    }
);

export function getApiErrorMessage(error, fallback = 'Ocurrió un error inesperado.') {
    return (
        error?.userMessage ||
        error?.response?.data?.error?.message ||
        error?.response?.data?.mensaje ||
        fallback
    );
}

export default api;
