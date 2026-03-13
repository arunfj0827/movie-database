import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaTimes, FaPlay, FaPlus, FaCheck } from 'react-icons/fa';
import { Movie, MovieDetails, Video, Cast, WatchProviders, ExternalIds, SceneChip } from '../types';
import { getImageUrl, getTitle, getYear, formatRuntime, truncate } from '../utils/constants';
import tmdbService from '../services/tmdb';
import { useMyList } from '../hooks/useMyList';
import { backendService, aiService } from '../services/api';
import { useProfiles } from '../hooks/useProfiles';

interface MovieModalProps {
    movie: Movie | null;
    onClose: () => void;
    /** Called when the user wants to play or seek inside a trailer.
     *  seekTo: seconds to jump to (from scene chip); omit to play from start.
     *  chips:  full chip list so the VideoPlayer overlay can show them. */
    onPlayTrailer?: (videoKey: string, seekTo?: number, chips?: SceneChip[]) => void;
}

// Pure helper — kept outside the component to avoid stale-closure issues in useEffect
const getPreferredVideo = (items: Video[]): Video | null => {
    const preferredTypes = new Set(['Trailer', 'Teaser', 'Clip', 'Featurette']);
    return (
        items.find((v) => v.site === 'YouTube' && preferredTypes.has(v.type)) ||
        items.find((v) => v.site === 'YouTube') ||
        null
    );
};

const buildFallbackSceneChips = (videoKey: string): SceneChip[] => {
    const base = videoKey
        .split('')
        .reduce((acc, char) => acc + (char.codePointAt(0) ?? 0), 0) % 20;

    return [
        { label: '🎬 Opening', timestamp: 8 + base },
        { label: '⚡ Action Beat', timestamp: 26 + base },
        { label: '🔥 Big Moment', timestamp: 48 + base },
        { label: '🏁 Final Tease', timestamp: 72 + base },
    ];
};

const MovieModal: React.FC<MovieModalProps> = ({ movie, onClose, onPlayTrailer }) => {
    const [details, setDetails] = useState<MovieDetails | null>(null);
    const [videos, setVideos] = useState<Video[]>([]);
    const [cast, setCast] = useState<Cast[]>([]);
    const [similar, setSimilar] = useState<Movie[]>([]);
    const [watchProviders, setWatchProviders] = useState<WatchProviders | null>(null);
    const [externalIds, setExternalIds] = useState<ExternalIds | null>(null);
    const [loading, setLoading] = useState(true);
    const [heroImageError, setHeroImageError] = useState(false);
    const [sceneChips, setSceneChips] = useState<SceneChip[]>([]);
    const [loadingChips, setLoadingChips] = useState(false);
    const [chipsError, setChipsError] = useState(false);
    const { isInList, toggleList } = useMyList();
    const { activeProfile } = useProfiles();

    useEffect(() => {
        if (!movie) return;
        setHeroImageError(false);
        // Reset stale data so the previous movie's trailer/images don't show
        setVideos([]);
        setDetails(null);
        setCast([]);
        setSimilar([]);
        setSceneChips([]);
        setLoadingChips(false);
        setChipsError(false);

        const fetchData = async () => {
            setLoading(true);
            try {
                const mediaType = movie.media_type || (movie.title ? 'movie' : 'tv');
                const [detailsData, videosData, creditsData, similarData, watchProvidersData, externalIdsData] = await Promise.all([
                    tmdbService.getDetails(movie.id, mediaType),
                    tmdbService.getVideos(movie.id, mediaType),
                    tmdbService.getCredits(movie.id, mediaType),
                    tmdbService.getSimilar(movie.id, mediaType),
                    tmdbService.getWatchProviders(movie.id, mediaType).catch(() => null),
                    tmdbService.getExternalIds(movie.id, mediaType).catch(() => null),
                ]);

                setDetails(detailsData);
                setVideos(videosData);
                setCast(creditsData.cast.slice(0, 6));
                setSimilar(similarData.slice(0, 6));
                setWatchProviders(watchProvidersData);
                setExternalIds(externalIdsData);
            } catch (error) {
                console.error('Error fetching movie details:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [movie?.id]);  // depend on ID, not object reference – prevents stale video from previous movie

    // Fetch Scene Chips from the AI microservice whenever a new trailer is available
    useEffect(() => {
        const trailer = getPreferredVideo(videos);
        if (!trailer) return;
        setSceneChips([]);
        setLoadingChips(true);
        aiService
            .getSceneChips(trailer.key)
            .then((chips) => {
                setSceneChips(chips.length > 0 ? chips : buildFallbackSceneChips(trailer.key));
                setChipsError(false);
            })
            .catch(() => {
                setSceneChips([]);
                setChipsError(true);
            })
            .finally(() => setLoadingChips(false));
    }, [videos]);

    // Prevent body scrolling
    useEffect(() => {
        if (movie) {
            document.body.style.overflow = 'hidden';
        }
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [movie]);

    const handlePlay = (seekTo?: number) => {
        const trailer = getPreferredVideo(videos);
        if (trailer && onPlayTrailer) {
            onPlayTrailer(trailer.key, seekTo, sceneChips);
            if (activeProfile?._id && movie) {
                backendService.addToHistory(activeProfile._id, movie.id.toString());
            }
            return;
        }

        const searchQuery = `${title} official trailer`;
        globalThis.open(
            `https://www.youtube.com/results?search_query=${encodeURIComponent(searchQuery)}`,
            '_blank',
            'noopener,noreferrer'
        );
    };

    if (!movie) return null;

    const title = getTitle(movie);
    const heroImagePath = details?.backdrop_path || movie.backdrop_path || details?.poster_path || movie.poster_path;
    const preferredVideo = getPreferredVideo(videos);

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 bg-black/80 flex items-start justify-center overflow-y-auto p-4 md:p-8"
                onClick={onClose}
            >
                <motion.div
                    initial={{ scale: 0.8, y: 100, opacity: 0 }}
                    animate={{ scale: 1, y: 0, opacity: 1 }}
                    exit={{ scale: 0.8, y: 100, opacity: 0 }}
                    transition={{ type: 'spring', damping: 30, stiffness: 300 }}
                    className="relative w-full max-w-4xl bg-netflix-darkgray rounded-lg overflow-hidden shadow-2xl my-8"
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* Close Button */}
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-netflix-black hover:bg-gray-800 flex items-center justify-center transition-colors"
                    >
                        <FaTimes className="h-5 w-5 text-white" />
                    </button>

                    {/* Hero Section */}
                    <div className="relative h-96">
                        {heroImagePath && !heroImageError ? (
                            <img
                                src={getImageUrl(
                                    heroImagePath,
                                    'large',
                                    details?.backdrop_path || movie.backdrop_path ? 'backdrop' : 'poster'
                                )}
                                alt={title}
                                className="w-full h-full object-cover"
                                onError={() => setHeroImageError(true)}
                            />
                        ) : (
                            <div className="w-full h-full bg-gradient-to-br from-gray-700 via-gray-800 to-gray-950 flex items-center justify-center p-8 text-center">
                                <div>
                                    <div className="text-gray-400 text-sm uppercase tracking-[0.35em] mb-4">MOVIEBASE</div>
                                    <h2 className="text-3xl md:text-5xl font-bold text-white">{title}</h2>
                                </div>
                            </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-netflix-darkgray via-netflix-darkgray/50 to-transparent" />

                        <div className="absolute bottom-0 left-0 right-0 p-8 space-y-4">
                            <h2 className="text-4xl md:text-5xl font-bold">{title}</h2>

                            <div className="flex flex-wrap gap-3">
                                <button
                                    onClick={() => handlePlay()}
                                    className="flex items-center space-x-2 px-6 py-2 bg-white text-black rounded font-bold hover:bg-gray-200 btn-transition"
                                >
                                    <FaPlay className="h-4 w-4" />
                                    <span>{preferredVideo ? 'Play Trailer' : 'Find Trailer'}</span>
                                </button>

                                <button
                                    onClick={() => toggleList(movie)}
                                    className="flex items-center space-x-2 px-6 py-2 bg-gray-500/70 text-white rounded font-bold hover:bg-gray-500/50 btn-transition"
                                >
                                    {isInList(movie.id) ? (
                                        <>
                                            <FaCheck className="h-4 w-4" />
                                            <span>In My List</span>
                                        </>
                                    ) : (
                                        <>
                                            <FaPlus className="h-4 w-4" />
                                            <span>Add to List</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Content */}
                    <div className="p-8 space-y-6">
                        {loading ? (
                            <div className="space-y-4">
                                <div className="h-4 bg-gray-700 rounded animate-pulse w-3/4" />
                                <div className="h-4 bg-gray-700 rounded animate-pulse w-full" />
                                <div className="h-4 bg-gray-700 rounded animate-pulse w-5/6" />
                            </div>
                        ) : (
                            <>
                                {/* Metadata */}
                                <div className="flex flex-wrap items-center gap-4 text-sm text-gray-300">
                                    <span className="text-green-400 font-bold">
                                        {Math.round(movie.vote_average * 10)}% Match
                                    </span>
                                    <span>{getYear(movie)}</span>
                                    {details?.runtime && <span>{formatRuntime(details.runtime)}</span>}
                                    {details?.number_of_seasons && (
                                        <span>{details.number_of_seasons} Season{details.number_of_seasons > 1 ? 's' : ''}</span>
                                    )}
                                    <span className="px-2 py-0.5 border border-gray-500">
                                        {movie.adult ? '18+' : '13+'}
                                    </span>
                                </div>

                                {/* Overview */}
                                <p className="text-lg leading-relaxed">{movie.overview}</p>

                                {/* ⚡ Jump to Scene — AI-generated scene chips */}
                                {preferredVideo && (
                                    <div>
                                        <h3 className="text-gray-400 mb-3 flex items-center gap-2 text-sm uppercase tracking-wider">
                                            <span>⚡</span>
                                            <span>Jump to Scene</span>
                                            {loadingChips && (
                                                <span className="inline-block w-3.5 h-3.5 border-t-2 border-gray-300 rounded-full animate-spin" />
                                            )}
                                        </h3>
                                        {loadingChips ? (
                                            <div className="flex flex-wrap gap-2">
                                                {['s1', 's2', 's3', 's4'].map((id) => (
                                                    <div
                                                        key={id}
                                                        className="h-8 w-28 bg-gray-700 rounded-full animate-pulse"
                                                    />
                                                ))}
                                            </div>
                                        ) : sceneChips.length > 0 ? (
                                            <div className="flex flex-wrap gap-2">
                                                {sceneChips.map((chip) => (
                                                    <button
                                                        key={`${chip.label}-${chip.timestamp}`}
                                                        onClick={() => handlePlay(chip.timestamp)}
                                                        className="px-4 py-2 bg-gray-700/60 hover:bg-gray-500/60 border border-gray-500/50 hover:border-gray-300/70 text-sm font-medium rounded-full transition-all hover:scale-105 whitespace-nowrap"
                                                        title={`Seek to ${chip.timestamp}s`}
                                                    >
                                                        {chip.label}
                                                    </button>
                                                ))}
                                            </div>
                                        ) : chipsError ? (
                                            <p className="text-xs text-gray-500 italic">
                                                Scene analysis is temporarily unavailable.
                                            </p>
                                        ) : (
                                            <p className="text-xs text-gray-500 italic">
                                                No scene chips available for this trailer right now.
                                            </p>
                                        )}
                                    </div>
                                )}

                                {/* Cast */}
                                {cast.length > 0 && (
                                    <div>
                                        <h3 className="text-gray-400 mb-2">Cast:</h3>
                                        <p className="text-sm text-gray-300">
                                            {cast.map((c, index) => (
                                                <span key={c.id}>
                                                    <a
                                                        href={`https://www.google.com/search?q=${encodeURIComponent(c.name)}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="hover:text-white hover:underline transition-colors"
                                                    >
                                                        {c.name}
                                                    </a>
                                                    {index < cast.length - 1 && ', '}
                                                </span>
                                            ))}
                                        </p>
                                    </div>
                                )}

                                {/* Genres */}
                                {details?.genres && details.genres.length > 0 && (
                                    <div>
                                        <h3 className="text-gray-400 mb-2">Genres:</h3>
                                        <div className="flex flex-wrap gap-2">
                                            {details.genres.map((genre) => (
                                                <span key={genre.id} className="genre-chip">
                                                    {genre.name}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Where to Watch / OTT Availability */}
                                {(watchProviders || externalIds?.imdb_id) && (
                                    <div className="border-t border-gray-700 pt-6 mt-6">
                                        <h3 className="text-xl font-bold mb-4">Where to Watch</h3>

                                        {/* Streaming Platforms */}
                                        {watchProviders?.flatrate && watchProviders.flatrate.length > 0 && (
                                            <div className="mb-4">
                                                <p className="text-sm text-gray-400 mb-3">Available on streaming:</p>
                                                <div className="flex flex-wrap gap-3">
                                                    {watchProviders.flatrate.map((provider) => (
                                                        <a
                                                            key={provider.provider_id}
                                                            href={watchProviders.link}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="flex flex-col items-center group cursor-pointer"
                                                        >
                                                            <img
                                                                src={`https://image.tmdb.org/t/p/original${provider.logo_path}`}
                                                                alt={provider.provider_name}
                                                                className="w-12 h-12 rounded-lg transition-transform group-hover:scale-110"
                                                                title={`Watch on ${provider.provider_name}`}
                                                            />
                                                            <span className="text-xs text-gray-400 mt-1 text-center max-w-[60px] truncate group-hover:text-white transition-colors">
                                                                {provider.provider_name}
                                                            </span>
                                                        </a>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {/* Rent/Buy Options */}
                                        {((watchProviders?.rent && watchProviders.rent.length > 0) ||
                                            (watchProviders?.buy && watchProviders.buy.length > 0)) && (
                                                <div className="mb-4">
                                                    <p className="text-sm text-gray-400 mb-3">Available to rent or buy:</p>
                                                    <div className="flex flex-wrap gap-3">
                                                        {[...(watchProviders.rent || []), ...(watchProviders.buy || [])]
                                                            .filter((provider, index, self) =>
                                                                index === self.findIndex((p) => p.provider_id === provider.provider_id)
                                                            )
                                                            .map((provider) => (
                                                                <a
                                                                    key={provider.provider_id}
                                                                    href={watchProviders.link}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    className="flex flex-col items-center group cursor-pointer"
                                                                >
                                                                    <img
                                                                        src={`https://image.tmdb.org/t/p/original${provider.logo_path}`}
                                                                        alt={provider.provider_name}
                                                                        className="w-12 h-12 rounded-lg opacity-80 group-hover:opacity-100 transition-all group-hover:scale-110"
                                                                        title={`Rent/Buy on ${provider.provider_name}`}
                                                                    />
                                                                    <span className="text-xs text-gray-400 mt-1 text-center max-w-[60px] truncate group-hover:text-white transition-colors">
                                                                        {provider.provider_name}
                                                                    </span>
                                                                </a>
                                                            ))
                                                        }
                                                    </div>
                                                </div>
                                            )}

                                        {/* Theater Status */}
                                        {details?.status === 'Released' && movie.release_date && (
                                            (() => {
                                                const releaseDate = new Date(movie.release_date);
                                                const now = new Date();
                                                const daysSinceRelease = Math.floor((now.getTime() - releaseDate.getTime()) / (1000 * 60 * 60 * 24));
                                                // Show "In Theaters" if released within last 90 days
                                                if (daysSinceRelease >= 0 && daysSinceRelease <= 90) {
                                                    return (
                                                        <div className="mb-4">
                                                            <div className="inline-flex items-center space-x-2 bg-gray-300/20 border border-gray-300 px-3 py-2 rounded">
                                                                <span className="text-xl">🎭</span>
                                                                <span className="text-sm font-semibold">Now in Theaters</span>
                                                            </div>
                                                        </div>
                                                    );
                                                }
                                                return null;
                                            })()
                                        )}

                                        {/* Coming to Streaming */}
                                        {!watchProviders?.flatrate && movie.release_date && (
                                            (() => {
                                                const releaseDate = new Date(movie.release_date);
                                                const now = new Date();
                                                const estimatedStreamingDate = new Date(releaseDate);
                                                estimatedStreamingDate.setDate(estimatedStreamingDate.getDate() + 90); // Typically 90 days after theater release

                                                if (releaseDate > now) {
                                                    return (
                                                        <div className="mb-4">
                                                            <div className="bg-gray-800/50 border border-gray-600 px-4 py-3 rounded">
                                                                <p className="text-sm text-gray-300">
                                                                    <span className="font-semibold">Coming to theaters:</span> {releaseDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    );
                                                } else if (estimatedStreamingDate > now && !watchProviders?.flatrate) {
                                                    return (
                                                        <div className="mb-4">
                                                            <div className="bg-gray-800/50 border border-gray-600 px-4 py-3 rounded">
                                                                <p className="text-sm text-gray-300">
                                                                    <span className="font-semibold">Expected on streaming:</span> ~{estimatedStreamingDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                                                                </p>
                                                                <p className="text-xs text-gray-500 mt-1">Typically available 90 days after theatrical release</p>
                                                            </div>
                                                        </div>
                                                    );
                                                }
                                                return null;
                                            })()
                                        )}

                                        {/* External Links */}
                                        <div className="flex flex-wrap gap-3">
                                            {externalIds?.imdb_id && (
                                                <a
                                                    href={`https://www.imdb.com/title/${externalIds.imdb_id}/`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="flex items-center space-x-2 px-4 py-2 bg-yellow-600 hover:bg-yellow-700 rounded font-semibold transition-colors"
                                                >
                                                    <span>🎬</span>
                                                    <span>Watch on IMDb</span>
                                                </a>
                                            )}
                                            {watchProviders?.link && (
                                                <a
                                                    href={watchProviders.link}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded font-semibold transition-colors"
                                                >
                                                    <span>🔗</span>
                                                    <span>View Options</span>
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                )}


                                {/* Similar Content */}
                                {similar.length > 0 && (
                                    <div>
                                        <h3 className="text-xl font-bold mb-4">More Like This</h3>
                                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                            {similar.map((item) => (
                                                <div key={item.id} className="relative cursor-pointer group">
                                                    <img
                                                        src={getImageUrl(item.backdrop_path, 'medium', 'backdrop')}
                                                        alt={getTitle(item)}
                                                        className="w-full aspect-video object-cover rounded"
                                                    />
                                                    <div className="mt-2">
                                                        <h4 className="text-sm font-semibold line-clamp-1">
                                                            {getTitle(item)}
                                                        </h4>
                                                        <p className="text-xs text-gray-400 line-clamp-2 mt-1">
                                                            {truncate(item.overview, 80)}
                                                        </p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};

export default MovieModal;
