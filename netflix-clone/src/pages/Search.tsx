import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FaSearch } from 'react-icons/fa';
import { motion } from 'framer-motion';
import { Movie, SceneChip } from '../types';
import { getImageUrl, getTitle } from '../utils/constants';
import { backendService } from '../services/api';
import tmdbService from '../services/tmdb';
import MovieModal from '../components/MovieModal';
import VideoPlayer from '../components/VideoPlayer';

const Search = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const [query, setQuery] = useState(searchParams.get('q') || '');
    const [results, setResults] = useState<Movie[]>([]);
    const [loading, setLoading] = useState(false);
    const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
    const [videoKey, setVideoKey] = useState<string | null>(null);
    const [sceneChips, setSceneChips] = useState<SceneChip[]>([]);
    const [initialSeekSeconds, setInitialSeekSeconds] = useState<number | undefined>(undefined);

    useEffect(() => {
        const searchQuery = searchParams.get('q');
        if (searchQuery) {
            setQuery(searchQuery);
            performSearch(searchQuery);
        }
    }, [searchParams]);

    const performSearch = async (searchQuery: string) => {
        if (!searchQuery.trim()) {
            setResults([]);
            return;
        }

        setLoading(true);
        try {
            const response = await backendService.search(searchQuery);
            // Backend returns { results: [...] } or TMDB format
            setResults(response.data.results || []);
        } catch (error) {
            console.error('Backend search failed, falling back to TMDB:', error);
            try {
                const tmdbResults = await tmdbService.searchMulti(searchQuery);
                setResults(tmdbResults);
            } catch (tmdbError) {
                console.error('TMDB search failed:', tmdbError);
                setResults([]);
            }
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (query.trim()) {
            setSearchParams({ q: query });
        }
    };



    return (
        <div className="min-h-screen bg-netflix-black pt-24 px-4 md:px-12 lg:px-16 pb-20">
            <div className="max-w-7xl mx-auto">
                {/* Search Bar */}
                <form onSubmit={handleSubmit} className="mb-12">
                    <div className="relative max-w-2xl mx-auto">
                        <input
                            type="text"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Search for movies, TV shows..."
                            className="w-full px-6 py-4 bg-netflix-darkgray text-white rounded-lg border-2 border-gray-700 focus:border-white outline-none transition-colors text-lg"
                            autoFocus
                        />
                        <button
                            type="submit"
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                        >
                            <FaSearch className="h-6 w-6" />
                        </button>
                    </div>
                </form>

                {/* Results */}
                {loading ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                        {[...Array(10)].map((_, i) => (
                            <div key={i} className="aspect-[2/3] bg-gray-800 rounded animate-pulse skeleton" />
                        ))}
                    </div>
                ) : results.length > 0 ? (
                    <>
                        <h2 className="text-2xl font-bold mb-6">
                            Results for "{searchParams.get('q')}"
                        </h2>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4"
                        >
                            {results.map((movie, index) => (
                                <motion.div
                                    key={movie.id}
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: index * 0.03 }}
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
                                                <h3 className="text-white font-bold text-sm line-clamp-2">
                                                    {getTitle(movie)}
                                                </h3>
                                                {movie.vote_average > 0 && (
                                                    <p className="text-green-400 text-xs mt-1">
                                                        {Math.round(movie.vote_average * 10)}% Match
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </motion.div>
                    </>
                ) : query.trim() && !loading ? (
                    <div className="text-center py-20">
                        <p className="text-gray-400 text-xl">
                            No results found for "{query}"
                        </p>
                    </div>
                ) : (
                    <div className="text-center py-20">
                        <FaSearch className="h-16 w-16 mx-auto mb-4 text-gray-600" />
                        <p className="text-gray-400 text-xl">
                            Search for your favorite movies and TV shows
                        </p>
                    </div>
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

export default Search;
