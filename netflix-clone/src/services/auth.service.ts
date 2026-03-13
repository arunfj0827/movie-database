import api from './api';
import { User } from '../types';

export interface AuthResponse {
    message: string;
    user: User;
    token: string;
}

export interface ErrorResponse {
    error: string;
    errors?: Array<{
        msg: string;
        param: string;
    }>;
}

class AuthService {
    /**
     * Register a new user
     */
    async register(email: string, password: string): Promise<AuthResponse> {
        try {
            const response = await api.post<AuthResponse>('/api/auth/register', {
                email,
                password,
            });

            // Store token in localStorage
            if (response.data.token) {
                localStorage.setItem('netflix_token', response.data.token);
            }

            return response.data;
        } catch (error: any) {
            const errorData: ErrorResponse = error.response?.data || { error: 'Registration failed' };
            throw new Error(errorData.error || 'Registration failed');
        }
    }

    /**
     * Login user
     */
    async login(email: string, password: string): Promise<AuthResponse> {
        try {
            const response = await api.post<AuthResponse>('/api/auth/login', {
                email,
                password,
            });

            // Store token in localStorage
            if (response.data.token) {
                localStorage.setItem('netflix_token', response.data.token);
            }

            return response.data;
        } catch (error: any) {
            const errorData: ErrorResponse = error.response?.data || { error: 'Login failed' };
            throw new Error(errorData.error || 'Invalid email or password');
        }
    }

    /**
     * Verify token and get current user
     */
    async verifyToken(): Promise<{ user: User }> {
        try {
            const response = await api.get<{ user: User }>('/api/auth/verify');
            return response.data;
        } catch (error: any) {
            localStorage.removeItem('netflix_token');
            throw new Error('Session expired');
        }
    }

    /**
     * Logout user
     */
    async logout(): Promise<void> {
        try {
            await api.post('/api/auth/logout');
        } catch (error) {
            // Continue with logout even if API call fails
            console.error('Logout API error:', error);
        } finally {
            localStorage.removeItem('netflix_token');
        }
    }

    /**
     * Check if user has a valid token
     */
    hasToken(): boolean {
        return !!localStorage.getItem('netflix_token');
    }
}

export default new AuthService();
