import { Request, Response } from 'express';
import User, { IUser } from '../models/User';

// Helper to get user from request (assuming auth middleware attaches it)
const getUser = (req: Request): IUser => (req as any).user;

/**
 * Get all profiles for the current user
 * GET /api/profiles
 */
export const getProfiles = async (req: Request, res: Response): Promise<void> => {
    try {
        const reqUser = getUser(req);
        if (!reqUser) {
            console.error('getProfiles: User not found in request');
            res.status(401).json({ error: 'User not authenticated' });
            return;
        }
        const user = await User.findById(reqUser._id);
        if (!user) {
            res.status(404).json({ error: 'User not found' });
            return;
        }
        res.json(user.profiles);
    } catch (error) {
        console.error('Get profiles error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

/**
 * Create a new profile
 * POST /api/profiles
 */
export const createProfile = async (req: Request, res: Response): Promise<void> => {
    try {
        const { name, avatar, isKids } = req.body;
        const reqUser = getUser(req);
        if (!reqUser) {
            res.status(401).json({ error: 'User not authenticated' });
            return;
        }
        const user = await User.findById(reqUser._id);

        if (!user) {
            res.status(404).json({ error: 'User not found' });
            return;
        }

        if (user.profiles.length >= 5) {
            res.status(400).json({ error: 'Maximum 5 profiles allowed' });
            return;
        }

        user.profiles.push({
            name,
            avatar: avatar || 'default-avatar.png',
            isKids: isKids || false,
            searchHistory: [],
            myList: []
        } as any);

        await user.save();
        res.status(201).json(user.profiles[user.profiles.length - 1]);
    } catch (error) {
        console.error('Create profile error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

/**
 * Update a profile
 * PUT /api/profiles/:id
 */
export const updateProfile = async (req: Request, res: Response): Promise<void> => {
    try {
        const { name, avatar, isKids } = req.body;
        const profileId = req.params.id;
        const reqUser = getUser(req);
        if (!reqUser) {
            res.status(401).json({ error: 'User not authenticated' });
            return;
        }
        const user = await User.findById(reqUser._id);

        if (!user) {
            res.status(404).json({ error: 'User not found' });
            return;
        }

        const profile = user.profiles.find(p => p._id.toString() === profileId);
        if (!profile) {
            res.status(404).json({ error: 'Profile not found' });
            return;
        }

        if (name) profile.name = name;
        if (avatar) profile.avatar = avatar;
        if (isKids !== undefined) profile.isKids = isKids;

        await user.save();
        res.json(profile);
    } catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

/**
 * Delete a profile
 * DELETE /api/profiles/:id
 */
export const deleteProfile = async (req: Request, res: Response): Promise<void> => {
    try {
        const profileId = req.params.id;
        const reqUser = getUser(req);
        if (!reqUser) {
            res.status(401).json({ error: 'User not authenticated' });
            return;
        }
        const user = await User.findById(reqUser._id);

        if (!user) {
            res.status(404).json({ error: 'User not found' });
            return;
        }

        const profileIndex = user.profiles.findIndex(p => p._id.toString() === profileId);
        if (profileIndex === -1) {
            res.status(404).json({ error: 'Profile not found' });
            return;
        }

        user.profiles.splice(profileIndex, 1);
        await user.save();
        res.json({ message: 'Profile deleted' });
    } catch (error) {
        console.error('Delete profile error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

/**
 * Add to Watch History
 * POST /api/profiles/:id/history
 */
export const addToHistory = async (req: Request, res: Response): Promise<void> => {
    try {
        const { contentId } = req.body;
        const profileId = req.params.id;
        const reqUser = getUser(req);
        if (!reqUser) {
            res.status(401).json({ error: 'User not authenticated' });
            return;
        }
        const user = await User.findById(reqUser._id);

        if (!user) {
            res.status(404).json({ error: 'User not found' });
            return;
        }

        const profile = user.profiles.find(p => p._id.toString() === profileId);
        if (!profile) {
            res.status(404).json({ error: 'Profile not found' });
            return;
        }

        // Remove existing entry if any (to move it to top)
        profile.searchHistory = profile.searchHistory.filter(id => id !== contentId);

        // Add to beginning of array (most recent first)
        // Note: Currently schema only stores strings (IDs). 
        // For full history with timestamps, we'd need to migrate the schema.
        // For now, we'll stick to the ID list as per current schema.
        profile.searchHistory.unshift(contentId);

        // Limit history size
        if (profile.searchHistory.length > 100) {
            profile.searchHistory = profile.searchHistory.slice(0, 100);
        }

        await user.save();
        res.json(profile.searchHistory);
    } catch (error) {
        console.error('Add to history error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

/**
 * Add to My List
 * POST /api/profiles/:id/list
 */
export const addToMyList = async (req: Request, res: Response): Promise<void> => {
    try {
        const { contentId } = req.body;
        const profileId = req.params.id;
        const reqUser = getUser(req);
        if (!reqUser) {
            res.status(401).json({ error: 'User not authenticated' });
            return;
        }
        const user = await User.findById(reqUser._id);

        if (!user) {
            res.status(404).json({ error: 'User not found' });
            return;
        }

        const profile = user.profiles.find(p => p._id.toString() === profileId);
        if (!profile) {
            res.status(404).json({ error: 'Profile not found' });
            return;
        }

        if (!profile.myList.includes(contentId)) {
            profile.myList.push(contentId);
            await user.save();
        }

        res.json(profile.myList);
    } catch (error) {
        console.error('Add to list error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

/**
 * Update Watch History
 * POST /api/profiles/:id/watch-history
 */
export const updateWatchHistory = async (req: Request, res: Response): Promise<void> => {
    try {
        const { contentId, progress, duration } = req.body;
        const profileId = req.params.id;
        const reqUser = getUser(req);
        if (!reqUser) {
            res.status(401).json({ error: 'User not authenticated' });
            return;
        }
        const user = await User.findById(reqUser._id);

        if (!user) {
            res.status(404).json({ error: 'User not found' });
            return;
        }

        const profile = user.profiles.find(p => p._id.toString() === profileId);
        if (!profile) {
            res.status(404).json({ error: 'Profile not found' });
            return;
        }

        // Initialize watchHistory if it doesn't exist (for old profiles)
        if (!profile.watchHistory) {
            profile.watchHistory = [];
        }

        const existingIndex = profile.watchHistory.findIndex(item => item.contentId === contentId);

        if (existingIndex !== -1) {
            // Update existing entry
            profile.watchHistory[existingIndex].progress = progress;
            profile.watchHistory[existingIndex].duration = duration;
            profile.watchHistory[existingIndex].lastWatched = new Date();

            // Move to top (most recent)
            const item = profile.watchHistory.splice(existingIndex, 1)[0];
            profile.watchHistory.unshift(item);
        } else {
            // Add new entry
            profile.watchHistory.unshift({
                contentId,
                progress,
                duration,
                lastWatched: new Date()
            });
        }

        // Limit history size (e.g., 100 items)
        if (profile.watchHistory.length > 100) {
            profile.watchHistory = profile.watchHistory.slice(0, 100);
        }

        await user.save();
        res.json(profile.watchHistory);
    } catch (error) {
        console.error('Update watch history error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

/**
 * Remove from My List
 * DELETE /api/profiles/:id/list/:contentId
 */
export const removeFromMyList = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id: profileId, contentId } = req.params;
        const reqUser = getUser(req);
        if (!reqUser) {
            res.status(401).json({ error: 'User not authenticated' });
            return;
        }
        const user = await User.findById(reqUser._id);

        if (!user) {
            res.status(404).json({ error: 'User not found' });
            return;
        }

        const profile = user.profiles.find(p => p._id.toString() === profileId);
        if (!profile) {
            res.status(404).json({ error: 'Profile not found' });
            return;
        }

        profile.myList = profile.myList.filter((id: string) => id !== contentId);
        await user.save();

        res.json(profile.myList);
    } catch (error) {
        console.error('Remove from list error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};
