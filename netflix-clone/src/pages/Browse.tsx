import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Movie, SceneChip } from '../types';
import Row from '../components/Row';
import MovieModal from '../components/MovieModal';
import VideoPlayer from '../components/VideoPlayer';
import tmdbService from '../services/tmdb';
import { generateDemoMovies } from '../utils/demoData';

const Browse = () => {
    const [searchParams] = useSearchParams();
    const type = searchParams.get('type') || 'movie';
    const genreId = searchParams.get('genre');
    const genreTitle = searchParams.get('title');
    const language = searchParams.get('language');
    const country = searchParams.get('country');

    const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
    const [videoKey, setVideoKey] = useState<string | null>(null);
    const [sceneChips, setSceneChips] = useState<SceneChip[]>([]);
    const [initialSeekSeconds, setInitialSeekSeconds] = useState<number | undefined>(undefined);
    const [content, setContent] = useState<Movie[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [apiError, setApiError] = useState(false);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);

    // Determine view mode: 'grid' for specific filters, 'row' for general browsing
    const viewMode = (genreId || language || country) ? 'grid' : 'row';

    const fetchContent = useCallback(async (pageNum: number, isLoadMore: boolean = false) => {
        if (!isLoadMore) setLoading(true);
        else setLoadingMore(true);

        try {
            let newData: Movie[] = [];

            if (genreId) {
                newData = await tmdbService.getByGenre(parseInt(genreId), type as 'movie' | 'tv', pageNum);
            } else if (language) {
                newData = await tmdbService.getByLanguage(language, type as 'movie' | 'tv', pageNum);
            } else if (country) {
                newData = await tmdbService.getByCountry(country, type as 'movie' | 'tv', pageNum);
            } else {
                // Standard row view fetching (no pagination needed here as it's static rows)
                switch (type) {
                    case 'tv':
                        const [popularTV, topRatedTV, airingToday] = await Promise.all([
                            tmdbService.getPopular('tv'),
                            tmdbService.getTopRated('tv'),
                            tmdbService.getAiringToday(),
                        ]);
                        newData = [...popularTV, ...topRatedTV, ...airingToday];
                        break;
                    case 'movie':
                        const [popularMovies, topRatedMovies, upcoming] = await Promise.all([
                            tmdbService.getPopular('movie'),
                            tmdbService.getTopRated('movie'),
                            tmdbService.getUpcoming(),
                        ]);
                        newData = [...popularMovies, ...topRatedMovies, ...upcoming];
                        break;
                    case 'trending':
                        const [trendingAll, trendingMovies, trendingTV] = await Promise.all([
                            tmdbService.getTrending('all', 'week'),
                            tmdbService.getTrending('movie', 'week'),
                            tmdbService.getTrending('tv', 'week'),
                        ]);
                        newData = [...trendingAll, ...trendingMovies, ...trendingTV];
                        break;
                    default:
                        newData = await tmdbService.getPopular('movie');
                }
            }

            if (isLoadMore) {
                setContent(prev => {
                    const combined = [...prev, ...newData];
                    // Remove duplicates
                    return Array.from(new Map(combined.map(item => [item.id, item])).values());
                });
            } else {
                setContent(newData);
            }

            setHasMore(newData.length > 0);
            setApiError(false);
        } catch (error) {
            console.error('Error fetching content:', error);
            if (!isLoadMore) {
                const demoMovies = generateDemoMovies(40);
                setContent(demoMovies);
                setApiError(true);
            }
        } finally {
            setLoading(false);
            setLoadingMore(false);
        }
    }, [type, genreId, language, country]);

    useEffect(() => {
        setPage(1);
        setHasMore(true);
        fetchContent(1, false);
    }, [fetchContent]);

    const handleLoadMore = () => {
        if (!loadingMore && hasMore) {
            const nextPage = page + 1;
            setPage(nextPage);
            fetchContent(nextPage, true);
        }
    };

    const handleMovieClick = (movie: Movie) => {
        setSelectedMovie(movie);
    };

    const getPageTitle = () => {
        if (genreTitle) return `${decodeURIComponent(genreTitle)} ${type === 'tv' ? 'TV Shows' : 'Movies'}`;
        if (language) return `${language.toUpperCase()} ${type === 'tv' ? 'TV Shows' : 'Movies'}`;
        if (country) return `${country.toUpperCase()} Content`;

        switch (type) {
            case 'tv': return 'TV Shows';
            case 'movie': return 'Movies';
            case 'trending': return 'New & Popular';
            default: return 'Browse';
        }
    };

    const getSubsections = () => {
        // Only used for 'row' view mode
        switch (type) {
            case 'tv':
                return [
                    { title: 'Popular on MOVIEBASE', start: 0, count: 20 },
                    { title: 'Top Rated TV Shows', start: 20, count: 20 },
                    { title: 'Airing Today', start: 40, count: 20 },
                ];
            case 'movie':
                return [
                    { title: 'Popular Movies', start: 0, count: 20 },
                    { title: 'Top Rated Movies', start: 20, count: 20 },
                    { title: 'Coming Soon', start: 40, count: 20 },
                ];
            case 'trending':
                return [
                    { title: 'Trending Now', start: 0, count: 20 },
                    { title: 'Trending Movies', start: 20, count: 20 },
                    { title: 'Trending TV Shows', start: 40, count: 20 },
                ];
            default:
                return [{ title: 'All Content', start: 0, count: 60 }];
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-netflix-black flex items-center justify-center">
                <div className="text-center">
                    <div className="inline-block animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-gray-300"></div>
                    <p className="text-gray-400 mt-4">Loading...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-netflix-black pt-20 pb-20">
            <div className="px-4 md:px-12 lg:px-16 mb-8">
                <h1 className="text-4xl md:text-5xl font-bold">{getPageTitle()}</h1>
            </div>

            {apiError && (
                <div className="mx-4 md:mx-12 lg:mx-16 mb-8">
                    <div className="bg-gray-200/90 backdrop-blur-sm rounded-lg p-4 text-black">
                        <p className="font-bold">⚠️ Using Demo Data</p>
                        <p>The TMDB API key is missing or invalid. Please create a <code className="bg-black/30 px-1 rounded">.env</code> file in your project directory with:</p>
                        <pre className="bg-black/30 p-2 rounded mt-2 text-sm overflow-x-auto">VITE_TMDB_API_KEY=your_api_key_here</pre>
                    </div>
                </div>
            )}

            {viewMode === 'grid' ? (
                <div className="px-4 md:px-12 lg:px-16">
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                        {content.map((movie) => (
                            <motion.div
                                key={movie.id}
                                layout
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="relative aspect-[2/3] cursor-pointer group"
                                onClick={() => handleMovieClick(movie)}
                            >
                                <img
                                    src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
                                    alt={movie.title || movie.name}
                                    className="w-full h-full object-cover rounded-md transition-transform duration-300 group-hover:scale-105"
                                    onError={(e) => {
                                        (e.target as HTMLImageElement).src = 'https://via.placeholder.com/500x750?text=No+Image';
                                    }}
                                />
                            </motion.div>
                        ))}
                    </div>

                    {hasMore && (
                        <div className="flex justify-center mt-12">
                            <button
                                onClick={handleLoadMore}
                                disabled={loadingMore}
                                className="px-8 py-3 bg-gray-300 text-black font-bold rounded hover:bg-gray-200 transition-colors disabled:opacity-50"
                            >
                                {loadingMore ? 'Loading...' : 'Load More'}
                            </button>
                        </div>
                    )}
                </div>
            ) : (
                <div className="space-y-12">
                    {getSubsections().map((section) => (
                        <Row
                            key={section.title}
                            title={section.title}
                            movies={content.slice(section.start, section.start + section.count)}
                            onMovieClick={handleMovieClick}
                        />
                    ))}
                </div>
            )}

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

export default Browse;
