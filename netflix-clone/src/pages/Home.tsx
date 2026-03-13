import { useState, useEffect } from 'react';
import { Movie, SceneChip } from '../types';
import Banner from '../components/Banner';
import Row from '../components/Row';
import MovieModal from '../components/MovieModal';
import VideoPlayer from '../components/VideoPlayer';
import tmdbService from '../services/tmdb';
import { backendService } from '../services/api';
import { useProfiles } from '../hooks/useProfiles';
import { useWatchHistory } from '../hooks/useWatchHistory';
import { generateDemoMovies } from '../utils/demoData';

const Home = () => {
    const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
    const [videoKey, setVideoKey] = useState<string | null>(null);
    const [playingMovieId, setPlayingMovieId] = useState<number | undefined>(undefined);
    const [sceneChips, setSceneChips] = useState<SceneChip[]>([]);
    const [initialSeekSeconds, setInitialSeekSeconds] = useState<number | undefined>(undefined);
    const [continueWatching, setContinueWatching] = useState<Movie[]>([]);
    const [trending, setTrending] = useState<Movie[]>([]);
    const [netflixOriginals, setNetflixOriginals] = useState<Movie[]>([]);
    const [topRated, setTopRated] = useState<Movie[]>([]);
    const [action, setAction] = useState<Movie[]>([]);
    const [comedy, setComedy] = useState<Movie[]>([]);
    const [horror, setHorror] = useState<Movie[]>([]);
    const [romance, setRomance] = useState<Movie[]>([]);
    const [documentaries, setDocumentaries] = useState<Movie[]>([]);
    const [nowPlaying, setNowPlaying] = useState<Movie[]>([]);
    const [loading, setLoading] = useState(true);
    const [apiError, setApiError] = useState(false);


    const { activeProfile } = useProfiles();
    const { getContinueWatching } = useWatchHistory();
    const [recommendations, setRecommendations] = useState<Movie[]>([]);

    // Fetch Continue Watching movies
    useEffect(() => {
        const fetchContinueWatching = async () => {
            if (activeProfile) {
                const historyItems = getContinueWatching();
                if (historyItems.length > 0) {
                    try {
                        const movies = await Promise.all(
                            historyItems.map(item => tmdbService.getMovie(item.movieId))
                        );
                        // Filter out any nulls/errors and cast to Movie[]
                        // Note: getMovie returns MovieDetails which is compatible with Movie for our purposes
                        setContinueWatching(movies.filter(Boolean) as unknown as Movie[]);
                    } catch (error) {
                        console.error('Error fetching continue watching movies:', error);
                    }
                } else {
                    setContinueWatching([]);
                }
            }
        };

        fetchContinueWatching();
    }, [activeProfile, getContinueWatching]);

    useEffect(() => {
        const fetchMovies = async () => {
            try {
                const requests = [
                    tmdbService.getTrending('all', 'week'),
                    tmdbService.getNetflixOriginals(),
                    tmdbService.getTopRated('movie'),
                    tmdbService.getActionMovies(),
                    tmdbService.getComedyMovies(),
                    tmdbService.getHorrorMovies(),
                    tmdbService.getRomanceMovies(),
                    tmdbService.getDocumentaries(),
                    tmdbService.getNowPlaying(),
                ];

                // Add recommendations request if profile is active
                if (activeProfile?._id) {
                    requests.push(backendService.getRecommendations(activeProfile._id).then(res => res.data));
                }

                const results = await Promise.all(requests);

                setTrending(results[0]);
                setNetflixOriginals(results[1]);
                setTopRated(results[2]);
                setAction(results[3]);
                setComedy(results[4]);
                setHorror(results[5]);
                setRomance(results[6]);
                setDocumentaries(results[7]);
                setNowPlaying(results[8]);

                if (activeProfile?._id && results[9]) {
                    setRecommendations(results[9]);
                }

                setApiError(false);
            } catch (error) {
                console.error('Error fetching movies:', error);
                // Use demo data if API fails
                const demoMovies = generateDemoMovies(20);
                setTrending(demoMovies.slice(0, 20));
                setNetflixOriginals(demoMovies.slice(0, 15));
                setTopRated(demoMovies.slice(0, 20));
                setAction(demoMovies.slice(0, 20));
                setComedy(demoMovies.slice(0, 20));
                setHorror(demoMovies.slice(0, 20));
                setRomance(demoMovies.slice(0, 20));
                setDocumentaries(demoMovies.slice(0, 20));
                setRecommendations(demoMovies.slice(5, 15));
                setApiError(true);
            } finally {
                setLoading(false);
            }
        };

        fetchMovies();
    }, [activeProfile]);

    const handleMovieClick = (movie: Movie) => {
        setSelectedMovie(movie);
    };

    const handlePlayClick = async (movie: Movie) => {
        try {
            const mediaType = movie.media_type || (movie.title ? 'movie' : 'tv');
            const videos = await tmdbService.getVideos(movie.id, mediaType);
            const trailer =
                videos.find((v) => v.site === 'YouTube' && ['Trailer', 'Teaser', 'Clip', 'Featurette'].includes(v.type)) ||
                videos.find((v) => v.site === 'YouTube');

            if (trailer) {
                setVideoKey(trailer.key);
                setPlayingMovieId(movie.id);
                if (activeProfile?._id) {
                    backendService.addToHistory(activeProfile._id, movie.id.toString());
                }
            } else {
                const movieTitle = movie.title || movie.name || 'movie';
                const searchQuery = `${movieTitle} official trailer`;
                globalThis.open(
                    `https://www.youtube.com/results?search_query=${encodeURIComponent(searchQuery)}`,
                    '_blank',
                    'noopener,noreferrer'
                );
            }
        } catch (error) {
            console.error('Error fetching trailer:', error);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-netflix-black flex items-center justify-center">
                <div className="text-center">
                    <div className="text-gray-200 text-6xl font-extrabold tracking-tight netflix-loader mx-auto mb-4">
                        MOVIEBASE
                    </div>
                    <p className="text-gray-400">Loading...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-netflix-black">
            {/* Banner */}
            <Banner onInfoClick={handleMovieClick} onPlayClick={handlePlayClick} />

            {/* API Key Warning */}
            {apiError && (
                <div className="relative z-20 -mt-20 mx-4 md:mx-12">
                    <div className="bg-gray-200/90 backdrop-blur-sm rounded-lg p-4 md:p-6 shadow-2xl border-2 border-gray-300 text-black">
                        <div className="flex items-start space-x-3">
                            <svg className="h-6 w-6 text-white flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                            <div className="flex-1">
                                <h3 className="text-white font-bold text-lg mb-2">TMDB API Key Required</h3>
                                <p className="text-white/90 text-sm leading-relaxed mb-3">
                                    You're seeing demo data because the TMDB API key is missing or invalid. To display real <span className="text-gray-200">MOVIEBASE</span> content:
                                </p>
                                <ol className="text-white/90 text-sm space-y-2 ml-4 list-decimal">
                                    <li>Get a free API key from <a href="https://www.themoviedb.org/settings/api" target="_blank" rel="noopener noreferrer" className="underline font-semibold hover:text-white">themoviedb.org/settings/api</a></li>
                                    <li>Open the <code className="bg-black/30 px-2 py-0.5 rounded">.env</code> file in your project root</li>
                                    <li>Replace <code className="bg-black/30 px-2 py-0.5 rounded">placeholder_key</code> with your actual API key</li>
                                    <li>Refresh this page</li>
                                </ol>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Continue Watching */}
            {continueWatching.length > 0 && (
                <div className="relative -mt-32 z-10">
                    <Row
                        title="Continue Watching"
                        movies={continueWatching}
                        onMovieClick={handleMovieClick}
                    />
                </div>
            )}

            {/* Movie Rows */}
            <div className="relative z-10 space-y-12 pb-20">
                <Row
                    title="Trending Now"
                    movies={trending}
                    onMovieClick={handleMovieClick}
                />

                {recommendations.length > 0 && (
                    <Row
                        title="Recommended for You"
                        movies={recommendations}
                        onMovieClick={handleMovieClick}
                    />
                )}

                <Row
                    title="Now in Theaters"
                    movies={nowPlaying}
                    onMovieClick={handleMovieClick}
                />

                <Row
                    title="Top 10 in Your Country"
                    movies={trending.slice(0, 10)}
                    onMovieClick={handleMovieClick}
                />

                <Row
                    title="MOVIEBASE Originals"
                    movies={netflixOriginals}
                    isLargeRow
                    onMovieClick={handleMovieClick}
                />

                <Row
                    title="Top Rated"
                    movies={topRated}
                    onMovieClick={handleMovieClick}
                />

                <Row
                    title="Action Movies"
                    movies={action}
                    onMovieClick={handleMovieClick}
                />

                <Row
                    title="Comedy Movies"
                    movies={comedy}
                    onMovieClick={handleMovieClick}
                />

                <Row
                    title="Horror Movies"
                    movies={horror}
                    onMovieClick={handleMovieClick}
                />

                <Row
                    title="Romance Movies"
                    movies={romance}
                    onMovieClick={handleMovieClick}
                />

                <Row
                    title="Documentaries"
                    movies={documentaries}
                    onMovieClick={handleMovieClick}
                />
            </div>

            {/* Modals */}
            <MovieModal
                movie={selectedMovie}
                onClose={() => setSelectedMovie(null)}
                onPlayTrailer={(key, seekTo, chips) => {
                    setVideoKey(key);
                    setInitialSeekSeconds(seekTo);
                    setSceneChips(chips ?? []);
                    if (selectedMovie) setPlayingMovieId(selectedMovie.id);
                }}
            />

            <VideoPlayer
                videoKey={videoKey}
                movieId={playingMovieId}
                sceneChips={sceneChips}
                initialSeekSeconds={initialSeekSeconds}
                onClose={() => {
                    setVideoKey(null);
                    setPlayingMovieId(undefined);
                    setSceneChips([]);
                    setInitialSeekSeconds(undefined);
                }}
            />
        </div>
    );
};

export default Home;
