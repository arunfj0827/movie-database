import { useState, useEffect } from 'react';
import { FaPlay, FaPlus, FaInfoCircle } from 'react-icons/fa';
import { motion } from 'framer-motion';
import { Movie } from '../types';
import { getImageUrl, getTitle, truncate } from '../utils/constants';
import tmdbService from '../services/tmdb';
import { useMyList } from '../hooks/useMyList';

interface BannerProps {
    onInfoClick?: (movie: Movie) => void;
    onPlayClick?: (movie: Movie) => void;
}

const Banner: React.FC<BannerProps> = ({ onInfoClick, onPlayClick }) => {
    const [movie, setMovie] = useState<Movie | null>(null);
    const [loading, setLoading] = useState(true);
    const { isInList, toggleList } = useMyList();

    useEffect(() => {
        const fetchBanner = async () => {
            try {
                const results = await tmdbService.getTrending('all', 'day');
                const randomMovie = results[Math.floor(Math.random() * results.length)];
                setMovie(randomMovie);
            } catch (error) {
                console.error('Error fetching banner movie:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchBanner();
    }, []);

    if (loading || !movie) {
        return (
            <div className="h-screen w-full bg-netflix-darkgray animate-pulse">
                <div className="h-full w-full skeleton"></div>
            </div>
        );
    }

    const title = getTitle(movie);

    return (
        <header
            className="relative h-screen w-full bg-cover bg-center"
            style={{
                backgroundImage: `url(${getImageUrl(movie.backdrop_path, 'large', 'backdrop')})`,
            }}
        >
            {/* Gradient Overlays */}
            <div className="absolute inset-0 bg-gradient-to-r from-black via-black/50 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-netflix-black via-transparent to-transparent" />

            {/* Content */}
            <div className="relative h-full flex items-center px-4 md:px-12 lg:px-16">
                <motion.div
                    initial={{ opacity: 0, y: 50 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                    className="max-w-2xl space-y-4 md:space-y-6"
                >
                    {/* Title */}
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                        className="text-4xl md:text-6xl lg:text-7xl font-bold drop-shadow-2xl"
                    >
                        {title}
                    </motion.h1>

                    {/* Overview */}
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.4 }}
                        className="text-sm md:text-lg lg:text-xl text-gray-200 drop-shadow-lg leading-relaxed"
                    >
                        {truncate(movie.overview, 200)}
                    </motion.p>

                    {/* Metadata */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.5 }}
                        className="flex items-center space-x-4 text-sm md:text-base"
                    >
                        <span className="flex items-center space-x-1">
                            <span className="text-green-400 font-bold">
                                {Math.round(movie.vote_average * 10)}% Match
                            </span>
                        </span>
                        <span className="text-gray-300">
                            {movie.release_date?.substring(0, 4) || movie.first_air_date?.substring(0, 4)}
                        </span>
                        <span className="px-2 py-0.5 border border-gray-400 text-gray-300 text-xs">
                            {movie.adult ? '18+' : '13+'}
                        </span>
                    </motion.div>

                    {/* Buttons */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.6 }}
                        className="flex flex-wrap gap-3 md:gap-4"
                    >
                        <button
                            onClick={() => onPlayClick?.(movie)}
                            className="flex items-center space-x-2 px-6 md:px-8 py-2 md:py-3 bg-white text-black rounded font-bold text-sm md:text-lg hover:bg-gray-200 btn-transition shadow-lg"
                        >
                            <FaPlay className="h-5 w-5" />
                            <span>Play</span>
                        </button>

                        <button
                            onClick={() => toggleList(movie)}
                            className="flex items-center space-x-2 px-6 md:px-8 py-2 md:py-3 bg-gray-500/70 text-white rounded font-bold text-sm md:text-lg hover:bg-gray-500/50 btn-transition backdrop-blur-sm shadow-lg"
                        >
                            <FaPlus className={`h-5 w-5 ${isInList(movie.id) ? 'rotate-45' : ''} transition-transform`} />
                            <span>{isInList(movie.id) ? 'Remove from List' : 'My List'}</span>
                        </button>

                        <button
                            onClick={() => onInfoClick?.(movie)}
                            className="flex items-center space-x-2 px-6 md:px-8 py-2 md:py-3 bg-gray-500/70 text-white rounded font-bold text-sm md:text-lg hover:bg-gray-500/50 btn-transition backdrop-blur-sm shadow-lg"
                        >
                            <FaInfoCircle className="h-5 w-5" />
                            <span>More Info</span>
                        </button>
                    </motion.div>
                </motion.div>
            </div>

            {/* Bottom Fade */}
            <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-netflix-black to-transparent" />
        </header>
    );
};

export default Banner;
