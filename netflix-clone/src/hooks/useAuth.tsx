import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import type { AuthState } from '../types';
import authService from '../services/auth.service';

interface AuthContextType extends AuthState {
    login: (email: string, password: string) => Promise<void>;
    signup: (email: string, password: string) => Promise<void>;
    loginAsGuest: () => void;
    logout: () => Promise<void>;
    loading: boolean;
    isGuest: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [authState, setAuthState] = useState<AuthState>({
        user: null,
        isAuthenticated: false,
    });
    const [loading, setLoading] = useState(true);
    const [isGuest, setIsGuest] = useState(false);

    // Auto-verify token on mount
    useEffect(() => {
        const verifyUser = async () => {
            if (authService.hasToken()) {
                try {
                    const { user } = await authService.verifyToken();
                    setAuthState({
                        user,
                        isAuthenticated: true,
                    });
                } catch (error) {
                    console.error('Token verification failed:', error);
                    setAuthState({
                        user: null,
                        isAuthenticated: false,
                    });
                }
            }
            setLoading(false);
        };

        verifyUser();
    }, []);

    const login = async (email: string, password: string): Promise<void> => {
        try {
            const response = await authService.login(email, password);
            setAuthState({
                user: response.user,
                isAuthenticated: true,
            });
        } catch (error: any) {
            throw error;
        }
    };

    const signup = async (email: string, password: string): Promise<void> => {
        try {
            const response = await authService.register(email, password);
            setAuthState({
                user: response.user,
                isAuthenticated: true,
            });
        } catch (error: any) {
            throw error;
        }
    };

    const loginAsGuest = (): void => {
        setAuthState({
            user: { id: 'guest', email: 'guest@moviebase.com' },
            isAuthenticated: true,
        });
        setIsGuest(true);
    };

    const logout = async (): Promise<void> => {
        try {
            if (!isGuest) {
                await authService.logout();
            }
            setAuthState({
                user: null,
                isAuthenticated: false,
            });
            setIsGuest(false);
        } catch (error) {
            console.error('Logout error:', error);
        }
    };

    return (
        <AuthContext.Provider
            value={{
                ...authState,
                login,
                signup,
                loginAsGuest,
                logout,
                loading,
                isGuest,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
