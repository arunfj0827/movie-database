import { useRef } from 'react';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import { Movie } from '../types';
import MovieCard from './MovieCard';

interface RowProps {
    title: string;
    movies: Movie[];
    isLargeRow?: boolean;
    onMovieClick?: (movie: Movie) => void;
}

const Row: React.FC<RowProps> = ({ title, movies, isLargeRow = false, onMovieClick }) => {
    const rowRef = useRef<HTMLDivElement>(null);
    const titleParts = title.split('MOVIEBASE');

    const scroll = (direction: 'left' | 'right') => {
        if (rowRef.current) {
            const scrollAmount = rowRef.current.clientWidth * 0.8;
            const scrollLeft =
                direction === 'left'
                    ? rowRef.current.scrollLeft - scrollAmount
                    : rowRef.current.scrollLeft + scrollAmount;

            rowRef.current.scrollTo({
                left: scrollLeft,
                behavior: 'smooth',
            });
        }
    };

    if (movies.length === 0) return null;

    return (
        <div className="space-y-3 md:space-y-4 px-4 md:px-12">
            {/* Title */}
            <h2 className="text-xl md:text-2xl font-bold text-white group-hover:text-gray-300 transition-colors">
                {titleParts.length > 1
                    ? titleParts.map((part, index) => (
                        <span key={`${part}-${index}`}>
                            {part}
                            {index < titleParts.length - 1 && <span className="text-gray-200">MOVIEBASE</span>}
                        </span>
                    ))
                    : title}
            </h2>

            {/* Row Container */}
            <div className="relative group">
                {/* Scroll Buttons */}
                <button
                    onClick={() => scroll('left')}
                    className="absolute left-0 top-0 bottom-0 z-40 w-12 bg-black/50 hover:bg-black/80 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm"
                    aria-label="Scroll left"
                >
                    <FaChevronLeft className="h-8 w-8" />
                </button>

                <button
                    onClick={() => scroll('right')}
                    className="absolute right-0 top-0 bottom-0 z-40 w-12 bg-black/50 hover:bg-black/80 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm"
                    aria-label="Scroll right"
                >
                    <FaChevronRight className="h-8 w-8" />
                </button>

                {/* Movies Container */}
                <div
                    ref={rowRef}
                    className="flex overflow-x-scroll overflow-y-hidden space-x-2 md:space-x-3 scrollbar-hide hide-scrollbar py-4"
                    style={{ scrollbarWidth: 'none' }}
                >
                    {movies.map((movie) => (
                        <MovieCard
                            key={movie.id}
                            movie={movie}
                            isLargeRow={isLargeRow}
                            onClick={() => onMovieClick?.(movie)}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Row;
