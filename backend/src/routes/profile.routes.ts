import { Router, Request, Response, NextFunction } from 'express';
import {
    getProfiles,
    createProfile,
    updateProfile,
    deleteProfile,
    addToMyList,
    removeFromMyList,
    addToHistory,
    updateWatchHistory
} from '../controllers/profile.controller';
import { getProfileRecommendations } from '../controllers/recommendation.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

console.log('Profile routes loaded');

router.use((req: Request, _res: Response, next: NextFunction) => {
    console.log('Profile route hit:', req.method, req.path);
    next();
});

// All routes are protected
router.use(authenticate);

router.get('/', getProfiles);
router.post('/', createProfile);
router.put('/:id', updateProfile);
router.delete('/:id', deleteProfile);

router.post('/:id/list', addToMyList);
router.delete('/:id/list/:contentId', removeFromMyList);

router.post('/:id/history', addToHistory);
router.post('/:id/watch-history', updateWatchHistory);
router.get('/:id/recommendations', getProfileRecommendations);

export default router;
