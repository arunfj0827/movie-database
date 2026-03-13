import axios, { AxiosInstance, AxiosError } from 'axios';
import type { SceneChip } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

// Create axios instance
const api: AxiosInstance = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor - Add auth token to requests
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('netflix_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor - Handle errors globally
api.interceptors.response.use(
    (response) => response,
    (error: AxiosError) => {
        if (error.response?.status === 401) {
            // Unauthorized - clear token and redirect to login
            localStorage.removeItem('netflix_token');
            localStorage.removeItem('netflix_auth');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export const backendService = {
    // Search
    search: (query: string) => api.get(`/api/search?q=${query}`),

    // Profile Data
    getProfiles: () => api.get('/api/profiles'),
    createProfile: (data: any) => api.post('/api/profiles', data),
    updateProfile: (id: string, data: any) => api.put(`/api/profiles/${id}`, data),
    deleteProfile: (id: string) => api.delete(`/api/profiles/${id}`),

    // Recommendations & History
    getRecommendations: (profileId: string) => api.get(`/api/profiles/${profileId}/recommendations`),
    addToHistory: (profileId: string, contentId: string) => api.post(`/api/profiles/${profileId}/history`, { contentId }),
    updateWatchHistory: (profileId: string, data: { contentId: string; progress: number; duration: number }) =>
        api.post(`/api/profiles/${profileId}/watch-history`, data),
    addToMyList: (profileId: string, contentId: string) => api.post(`/api/profiles/${profileId}/list`, { contentId }),
    removeFromMyList: (profileId: string, contentId: string) => api.delete(`/api/profiles/${profileId}/list/${contentId}`),
};

export default api;

// ── AI Scene Analysis microservice (Python/FastAPI on port 8000) ─────────────
const AI_SERVICE_URL = (import.meta.env.VITE_AI_SERVICE_URL as string | undefined) || 'http://localhost:8000';

export const aiService = {
    /**
     * Fetch Scene Chips for a YouTube video key from the AI microservice.
     * Returns an empty array on any error so the UI degrades gracefully.
     */
    getSceneChips: async (videoKey: string): Promise<SceneChip[]> => {
        try {
            const response = await axios.get<SceneChip[]>(
                `${AI_SERVICE_URL}/api/scene-chips/${encodeURIComponent(videoKey)}`,
                { timeout: 12_000 },
            );
            return Array.isArray(response.data) ? response.data : [];
        } catch {
            return [];
        }
    },
};
