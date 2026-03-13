import { useState, useEffect } from 'react';
import { WatchProgress } from '../types';
import { backendService } from '../services/api';
import { useProfiles } from './useProfiles';

export const useWatchHistory = () => {
    const [watchHistory, setWatchHistory] = useState<WatchProgress[]>([]);
    const { activeProfile } = useProfiles();

    // Load from active profile
    useEffect(() => {
        if (activeProfile?.watchHistory) {
            const history: WatchProgress[] = activeProfile.watchHistory.map((item) => ({
                movieId: parseInt(item.contentId),
                progress: item.progress,
                duration: item.duration,
                timestamp: new Date(item.lastWatched).getTime(),
            }));
            setWatchHistory(history);
        } else {
            setWatchHistory([]);
        }
    }, [activeProfile]);

    const updateProgress = async (movieId: number, progress: number, duration: number) => {
        // Optimistic update
        setWatchHistory((prev) => {
            const existing = prev.find((item) => item.movieId === movieId);
            if (existing) {
                return prev.map((item) =>
                    item.movieId === movieId
                        ? { ...item, progress, duration, timestamp: Date.now() }
                        : item
                );
            } else {
                return [...prev, { movieId, progress, duration, timestamp: Date.now() }];
            }
        });

        // Sync to backend
        if (activeProfile?._id) {
            try {
                await backendService.updateWatchHistory(activeProfile._id, {
                    contentId: movieId.toString(),
                    progress,
                    duration,
                });
            } catch (error) {
                console.error('Error syncing watch history:', error);
            }
        }
    };

    const getProgress = (movieId: number): WatchProgress | undefined => {
        return watchHistory.find((item) => item.movieId === movieId);
    };

    const getContinueWatching = (): WatchProgress[] => {
        // Return items with progress between 5% and 95%
        return watchHistory
            .filter((item) => item.progress >= 5 && item.progress < 95)
            .sort((a, b) => b.timestamp - a.timestamp)
            .slice(0, 10);
    };

    return {
        watchHistory,
        updateProgress,
        getProgress,
        getContinueWatching,
    };
};
