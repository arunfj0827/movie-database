import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import api from '../services/api';
import { Profile } from '../types';
import { useAuth } from './useAuth';

const ACTIVE_PROFILE_KEY = 'netflix_active_profile';
const GUEST_PROFILES_KEY = 'netflix_guest_profiles';

interface ProfilesContextType {
    profiles: Profile[];
    activeProfile: Profile | null;
    loading: boolean;
    error: string | null;
    selectProfile: (profile: Profile) => void;
    addProfile: (profileData: Omit<Profile, 'id' | '_id'>) => Promise<Profile>;
    updateProfile: (id: string, updates: Partial<Profile>) => Promise<void>;
    deleteProfile: (id: string) => Promise<void>;
}

const ProfilesContext = createContext<ProfilesContextType | undefined>(undefined);

export const ProfilesProvider = ({ children }: { children: ReactNode }) => {
    const [profiles, setProfiles] = useState<Profile[]>([]);
    const [activeProfile, setActiveProfile] = useState<Profile | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Get authentication state
    const { isAuthenticated, loading: authLoading, isGuest } = useAuth();

    // Fetch profiles only when authenticated
    useEffect(() => {
        // Wait for auth to finish loading and only fetch if authenticated
        if (authLoading) {
            return;
        }

        if (isAuthenticated) {
            if (isGuest) {
                loadGuestProfiles();
            } else {
                fetchProfiles();
            }
        } else {
            // User is not authenticated, reset profiles state
            setProfiles([]);
            setActiveProfile(null);
            setLoading(false);
        }
    }, [isAuthenticated, authLoading, isGuest]);

    const loadGuestProfiles = () => {
        try {
            const stored = localStorage.getItem(GUEST_PROFILES_KEY);
            const guestProfiles = stored ? JSON.parse(stored) : [];
            setProfiles(guestProfiles);

            const storedActiveId = localStorage.getItem(ACTIVE_PROFILE_KEY);
            if (storedActiveId) {
                const active = guestProfiles.find((p: Profile) => p.id === storedActiveId);
                if (active) setActiveProfile(active);
            }
        } catch (err) {
            console.error('Error loading guest profiles:', err);
        } finally {
            setLoading(false);
        }
    };

    const saveGuestProfiles = (newProfiles: Profile[]) => {
        localStorage.setItem(GUEST_PROFILES_KEY, JSON.stringify(newProfiles));
    };

    const fetchProfiles = async () => {
        try {
            setLoading(true);
            const response = await api.get('/api/profiles');
            console.log('Fetched profiles:', response.data);
            setProfiles(response.data);

            // Restore active profile
            const storedActiveId = localStorage.getItem(ACTIVE_PROFILE_KEY);
            console.log('Stored active profile ID:', storedActiveId);

            if (storedActiveId) {
                const active = response.data.find((p: any) => p._id === storedActiveId || p.id === storedActiveId);
                console.log('Found active profile:', active);
                if (active) setActiveProfile(active);
            }
        } catch (err) {
            console.error('Error fetching profiles:', err);
            setError('Failed to load profiles');
        } finally {
            setLoading(false);
        }
    };

    const selectProfile = (profile: Profile) => {
        console.log('Selecting profile:', profile);
        const id = profile._id || profile.id;
        if (id) {
            localStorage.setItem(ACTIVE_PROFILE_KEY, id);
            console.log('Saved active profile ID to localStorage:', id);
        }
        setActiveProfile(profile);
    };

    const addProfile = async (profileData: Omit<Profile, 'id' | '_id'>): Promise<Profile> => {
        // Guest user - store locally
        if (isGuest) {
            const newProfile: Profile = {
                ...profileData,
                id: `guest_${Date.now()}`,
            };
            const newProfiles = [...profiles, newProfile];
            setProfiles(newProfiles);
            saveGuestProfiles(newProfiles);
            return newProfile;
        }

        // Authenticated user - use API
        try {
            console.log('Adding profile:', profileData);
            const response = await api.post('/api/profiles', profileData);
            console.log('Add profile response:', response.data);
            setProfiles((prev) => [...prev, response.data]);
            return response.data;
        } catch (err) {
            console.error('Error adding profile:', err);
            throw err;
        }
    };

    const updateProfile = async (id: string, updates: Partial<Profile>) => {
        // Guest user - update locally
        if (isGuest) {
            const newProfiles = profiles.map((p) => 
                p.id === id ? { ...p, ...updates } : p
            );
            setProfiles(newProfiles);
            saveGuestProfiles(newProfiles);
            if (activeProfile && activeProfile.id === id) {
                setActiveProfile({ ...activeProfile, ...updates });
            }
            return;
        }

        // Authenticated user - use API
        try {
            const response = await api.put(`/api/profiles/${id}`, updates);
            setProfiles((prev) =>
                prev.map((p) => (p._id === id || p.id === id ? response.data : p))
            );
            if (activeProfile && (activeProfile._id === id || activeProfile.id === id)) {
                setActiveProfile(response.data);
            }
        } catch (err) {
            console.error('Error updating profile:', err);
            throw err;
        }
    };

    const deleteProfile = async (id: string) => {
        // Guest user - delete locally
        if (isGuest) {
            const newProfiles = profiles.filter((p) => p.id !== id);
            setProfiles(newProfiles);
            saveGuestProfiles(newProfiles);
            if (activeProfile && activeProfile.id === id) {
                setActiveProfile(null);
                localStorage.removeItem(ACTIVE_PROFILE_KEY);
            }
            return;
        }

        // Authenticated user - use API
        try {
            await api.delete(`/api/profiles/${id}`);
            setProfiles((prev) => prev.filter((p) => p._id !== id && p.id !== id));
            if (activeProfile && (activeProfile._id === id || activeProfile.id === id)) {
                setActiveProfile(null);
                localStorage.removeItem(ACTIVE_PROFILE_KEY);
            }
        } catch (err) {
            console.error('Error deleting profile:', err);
            throw err;
        }
    };

    return (
        <ProfilesContext.Provider
            value={{
                profiles,
                activeProfile,
                loading,
                error,
                selectProfile,
                addProfile,
                updateProfile,
                deleteProfile,
            }
            }
        >
            {children}
        </ProfilesContext.Provider>
    );
};

export const useProfiles = () => {
    const context = useContext(ProfilesContext);
    if (context === undefined) {
        throw new Error('useProfiles must be used within a ProfilesProvider');
    }
    return context;
};
