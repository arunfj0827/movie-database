import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaTimes } from 'react-icons/fa';
import YouTube, { YouTubeEvent } from 'react-youtube';
import { useWatchHistory } from '../hooks/useWatchHistory';
import type { SceneChip } from '../types';

interface VideoPlayerProps {
    videoKey: string | null;
    movieId?: number;
    /** Scene chips from the AI service – shown as a seek bar inside the player */
    sceneChips?: SceneChip[];
    /** If set, seek to this second when the player is ready */
    initialSeekSeconds?: number;
    onClose: () => void;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({ videoKey, movieId, sceneChips, initialSeekSeconds, onClose }) => {
    const { updateProgress, getProgress } = useWatchHistory();
    const playerRef = useRef<any>(null);
    const progressInterval = useRef<any>(null);
    const [initialSeekDone, setInitialSeekDone] = useState(false);

    // Prevent body scrolling when modal is open
    useEffect(() => {
        if (videoKey) {
            document.body.style.overflow = 'hidden';
        }
        return () => {
            document.body.style.overflow = 'unset';
            if (progressInterval.current) {
                clearInterval(progressInterval.current);
            }
        };
    }, [videoKey]);

    // Reset seek flag whenever a new video is opened
    useEffect(() => {
        setInitialSeekDone(false);
    }, [videoKey]);

    if (!videoKey) return null;

    const opts = {
        height: '100%',
        width: '100%',
        playerVars: {
            autoplay: 1,
            controls: 1,
            modestbranding: 1,
            rel: 0,
        },
    };

    const handleReady = (event: YouTubeEvent) => {
        playerRef.current = event.target;

        if (!initialSeekDone) {
            if (initialSeekSeconds !== undefined && initialSeekSeconds > 0) {
                // Scene-chip seek takes priority
                event.target.seekTo(initialSeekSeconds, true);
            } else if (movieId) {
                // Restore saved watch progress
                const savedProgress = getProgress(movieId);
                if (savedProgress && savedProgress.progress > 0 && savedProgress.progress < 95) {
                    const duration = event.target.getDuration();
                    const seekTime = (savedProgress.progress / 100) * duration;
                    event.target.seekTo(seekTime, true);
                }
            }
            setInitialSeekDone(true);
        }
    };

    const handleStateChange = (event: YouTubeEvent) => {
        // 1 = Playing
        if (event.data === 1) {
            startTracking();
        } else {
            stopTracking();
            // Also save on pause (2) or buffer (3)
            if (event.data === 2) {
                saveProgress();
            }
        }
    };

    const startTracking = () => {
        if (progressInterval.current) clearInterval(progressInterval.current);
        progressInterval.current = setInterval(() => {
            saveProgress();
        }, 5000); // Save every 5 seconds
    };

    const stopTracking = () => {
        if (progressInterval.current) {
            clearInterval(progressInterval.current);
            progressInterval.current = null;
        }
    };

    const saveProgress = () => {
        if (playerRef.current && movieId) {
            const currentTime = playerRef.current.getCurrentTime();
            const duration = playerRef.current.getDuration();

            if (duration > 0) {
                const progress = (currentTime / duration) * 100;
                updateProgress(movieId, progress, duration);
            }
        }
    };

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-4 md:p-8"
                onClick={() => {
                    saveProgress();
                    onClose();
                }}
            >
                <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.8, opacity: 0 }}
                    transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                    className="relative w-full max-w-6xl aspect-video bg-black rounded-lg overflow-hidden shadow-2xl"
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* Close Button */}
                    <button
                        onClick={() => {
                            saveProgress();
                            onClose();
                        }}
                        className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-black/80 hover:bg-black flex items-center justify-center transition-colors"
                        aria-label="Close video"
                    >
                        <FaTimes className="h-5 w-5 text-white" />
                    </button>

                    {/* YouTube Player */}
                    <YouTube
                        videoId={videoKey}
                        opts={opts}
                        className="w-full h-full"
                        onReady={handleReady}
                        onStateChange={handleStateChange}
                    />

                    {/* Scene Chips — Jump-to-Scene overlay */}
                    {sceneChips && sceneChips.length > 0 && (
                        <div className="absolute bottom-14 left-0 right-0 px-4 pb-2 flex justify-center pointer-events-none z-10">
                            <div className="flex flex-wrap gap-2 justify-center pointer-events-auto">
                                {sceneChips.map((chip) => (
                                    <button
                                        key={`${chip.label}-${chip.timestamp}`}
                                        onClick={() => playerRef.current?.seekTo(chip.timestamp, true)}
                                        className="px-3 py-1.5 bg-black/75 hover:bg-white/20 text-white text-xs font-semibold rounded-full border border-white/30 backdrop-blur-sm transition-all hover:scale-105 whitespace-nowrap"
                                        title={`Jump to ${chip.timestamp}s`}
                                    >
                                        {chip.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};

export default VideoPlayer;
