import { useState } from 'react';
import { FaPlay, FaPlus, FaCheck, FaChevronDown } from 'react-icons/fa';
import { motion } from 'framer-motion';
import { Movie } from '../types';
import { getImageUrl, getTitle, getMaturityRating } from '../utils/constants';
import { useMyList } from '../hooks/useMyList';
import { useWatchHistory } from '../hooks/useWatchHistory';

interface MovieCardProps {
    movie: Movie;
    isLargeRow?: boolean;
    onClick?: () => void;
    showTop10Badge?: boolean;
    badgeNumber?: number;
}

const MovieCard: React.FC<MovieCardProps> = ({
    movie,
    isLargeRow = false,
    onClick,
    showTop10Badge = false,
    badgeNumber,
}) => {
    const [isHovered, setIsHovered] = useState(false);
    const [imageError, setImageError] = useState(false);
    const { isInList, toggleList } = useMyList();
    const { getProgress } = useWatchHistory();

    const title = getTitle(movie);
    const imageType = isLargeRow ? 'poster' : 'backdrop';
    const imageUrl = getImageUrl(movie[`${imageType}_path`], 'medium', imageType);
    const progress = getProgress(movie.id);
    const hasImage = Boolean(movie[`${imageType}_path`]) && !imageError;

    return (
        <motion.div
            className="relative flex-shrink-0 cursor-pointer"
            style={{
                width: isLargeRow ? '200px' : '300px',
                height: isLargeRow ? '300px' : '169px',
            }}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            whileHover={{ scale: 1.05 }}
            transition={{ duration: 0.3 }}
        >
            {/* Top 10 Badge */}
            {showTop10Badge && badgeNumber && (
                <div className="absolute -left-2 top-0 bottom-0 flex items-center z-10">
                    <div className="top10-badge text-black" style={{ fontSize: '10rem' }}>
                        {badgeNumber}
                    </div>
                </div>
            )}

            {/* Movie Image */}
            <div
                className="relative w-full h-full rounded overflow-hidden bg-netflix-gray shadow-lg"
                onClick={onClick}
                onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onClick?.();
                    }
                }}
                role="button"
                tabIndex={0}
            >
                {hasImage ? (
                    <img
                        src={imageUrl}
                        alt={title}
                        className="w-full h-full object-cover"
                        loading="lazy"
                        onError={() => setImageError(true)}
                    />
                ) : (
                    <div className="w-full h-full bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center p-4 text-center">
                        <div>
                            <div className="text-gray-300 text-xs uppercase tracking-[0.3em] mb-3">MOVIEBASE</div>
                            <h3 className="text-white font-bold text-lg leading-tight">{title}</h3>
                        </div>
                    </div>
                )}

                {/* Progress Bar */}
                {progress && progress.progress > 0 && (
                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-700">
                        <div
                            className="h-full bg-gray-300"
                            style={{ width: `${progress.progress}%` }}
                        />
                    </div>
                )}

                {/* Hover Overlay */}
                {isHovered && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent"
                    >
                        <div className="absolute bottom-0 left-0 right-0 p-4 space-y-3">
                            {/* Title */}
                            <h3 className="text-white font-bold text-sm line-clamp-2">{title}</h3>

                            {/* Metadata */}
                            <div className="flex items-center space-x-2 text-xs">
                                <span className="text-green-400 font-bold">
                                    {Math.round(movie.vote_average * 10)}%
                                </span>
                                <span className="px-1.5 py-0.5 border border-gray-400 text-gray-300">
                                    {getMaturityRating(movie.adult, movie.vote_average)}
                                </span>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex items-center space-x-2">
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                    }}
                                    className="w-8 h-8 rounded-full bg-white hover:bg-gray-200 flex items-center justify-center transition-colors"
                                    aria-label="Play"
                                >
                                    <FaPlay className="h-3 w-3 text-black ml-0.5" />
                                </button>

                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        toggleList(movie);
                                    }}
                                    className="w-8 h-8 rounded-full border-2 border-gray-400 hover:border-white bg-black/50 flex items-center justify-center transition-colors"
                                    aria-label={isInList(movie.id) ? 'Remove from list' : 'Add to list'}
                                >
                                    {isInList(movie.id) ? (
                                        <FaCheck className="h-3 w-3 text-white" />
                                    ) : (
                                        <FaPlus className="h-3 w-3 text-white" />
                                    )}
                                </button>

                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onClick?.();
                                    }}
                                    className="w-8 h-8 rounded-full border-2 border-gray-400 hover:border-white bg-black/50 flex items-center justify-center transition-colors ml-auto"
                                    aria-label="More info"
                                >
                                    <FaChevronDown className="h-3 w-3 text-white" />
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </div>
        </motion.div>
    );
};

export default MovieCard;
