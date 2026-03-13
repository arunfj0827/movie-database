import { useState } from 'react';
import { motion } from 'framer-motion';
import { useMyList } from '../hooks/useMyList';
import { getImageUrl, getTitle } from '../utils/constants';
import { Movie, SceneChip } from '../types';
import MovieModal from '../components/MovieModal';
import VideoPlayer from '../components/VideoPlayer';
import tmdbService from '../services/tmdb';

const MyList = () => {
    const { myList, removeFromList } = useMyList();
    const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
    const [videoKey, setVideoKey] = useState<string | null>(null);
    const [sceneChips, setSceneChips] = useState<SceneChip[]>([]);
    const [initialSeekSeconds, setInitialSeekSeconds] = useState<number | undefined>(undefined);

    const handlePlayClick = async (movie: Movie) => {
        try {
            const mediaType = movie.media_type || (movie.title ? 'movie' : 'tv');
            const videos = await tmdbService.getVideos(movie.id, mediaType);
            const trailer = videos.find((v) => v.type === 'Trailer') || videos[0];
            if (trailer) {
                setVideoKey(trailer.key);
            }
        } catch (error) {
            console.error('Error fetching trailer:', error);
        }
    };

    return (
        <div className="min-h-screen bg-netflix-black pt-24 px-4 md:px-12 lg:px-16 pb-20">
            <div className="max-w-7xl mx-auto">
                <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-4xl md:text-5xl font-bold mb-8"
                >
                    My List
                </motion.h1>

                {myList.length === 0 ? (
                    <div className="text-center py-20">
                        <svg
                            className="h-24 w-24 mx-auto mb-4 text-gray-600"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                            />
                        </svg>
                        <h2 className="text-2xl font-bold text-gray-400 mb-2">
                            Your list is empty
                        </h2>
                        <p className="text-gray-500">
                            Add movies and shows to watch them later
                        </p>
                    </div>
                ) : (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4"
                    >
                        {myList.map(({ movie }, index) => (
                            <motion.div
                                key={movie.id}
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: index * 0.05 }}
                                className="relative group cursor-pointer"
                                onClick={() => setSelectedMovie(movie)}
                            >
                                <div className="relative aspect-[2/3] rounded overflow-hidden bg-netflix-gray">
                                    <img
                                        src={getImageUrl(movie.poster_path, 'medium', 'poster')}
                                        alt={getTitle(movie)}
                                        className="w-full h-full object-cover transition-transform group-hover:scale-110 duration-300"
                                    />

                                    <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                                        <div className="absolute bottom-0 left-0 right-0 p-4">
                                            <h3 className="text-white font-bold text-sm line-clamp-2 mb-2">
                                                {getTitle(movie)}
                                            </h3>
                                            <div className="flex space-x-2">
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handlePlayClick(movie);
                                                    }}
                                                    className="flex-1 py-1 bg-white text-black text-xs rounded font-bold hover:bg-gray-200 transition-colors"
                                                >
                                                    Play
                                                </button>
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        removeFromList(movie.id);
                                                    }}
                                                    className="px-3 py-1 bg-gray-500/70 text-white text-xs rounded font-bold hover:bg-gray-500/50 transition-colors"
                                                >
                                                    Remove
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </motion.div>
                )}
            </div>

            {/* Modals */}
            <MovieModal
                movie={selectedMovie}
                onClose={() => setSelectedMovie(null)}
                onPlayTrailer={(key, seekTo, chips) => {
                    setVideoKey(key);
                    setInitialSeekSeconds(seekTo);
                    setSceneChips(chips ?? []);
                }}
            />

            <VideoPlayer
                videoKey={videoKey}
                sceneChips={sceneChips}
                initialSeekSeconds={initialSeekSeconds}
                onClose={() => {
                    setVideoKey(null);
                    setSceneChips([]);
                    setInitialSeekSeconds(undefined);
                }}
            />
        </div>
    );
};

export default MyList;
