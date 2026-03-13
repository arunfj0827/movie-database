import { Request, Response } from 'express';
import { getPersonalizedRecommendations } from '../services/recommendation.service';
import User from '../models/User';

// Helper to get user from request
const getUser = (req: Request): any => (req as any).user;

/**
 * Get recommendations for a profile
 * GET /api/profiles/:id/recommendations
 */
export const getProfileRecommendations = async (req: Request, res: Response): Promise<void> => {
    try {
        const profileId = req.params.id;
        const user = await User.findById(getUser(req)._id);

        if (!user) {
            res.status(404).json({ error: 'User not found' });
            return;
        }

        const profile = user.profiles.find(p => p._id.toString() === profileId);
        if (!profile) {
            res.status(404).json({ error: 'Profile not found' });
            return;
        }

        const recommendations = await getPersonalizedRecommendations(profile.searchHistory);
        res.json(recommendations);
    } catch (error) {
        console.error('Get recommendations error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};
