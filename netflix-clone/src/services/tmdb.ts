import axios from 'axios';
import { Movie, MovieDetails, VideosResponse, Credits, GenresResponse, WatchProvidersResponse, ExternalIds } from '../types';
import { TMDB_BASE_URL, TMDB_API_KEY } from '../utils/constants';

const api = axios.create({
    baseURL: TMDB_BASE_URL,
    params: {
        api_key: TMDB_API_KEY,
    },
});

export const tmdbService = {
    // Get Trending (Movies & TV Shows)
    getTrending: async (mediaType: 'all' | 'movie' | 'tv' = 'all', timeWindow: 'day' | 'week' = 'week') => {
        const response = await api.get<{ results: Movie[] }>(`/trending/${mediaType}/${timeWindow}`);
        return response.data.results;
    },

    // Get Netflix Originals (TV Shows with network=213)
    getNetflixOriginals: async () => {
        const response = await api.get<{ results: Movie[] }>('/discover/tv', {
            params: {
                with_networks: 213,
                sort_by: 'popularity.desc',
            },
        });
        return response.data.results;
    },

    // Get Top Rated
    getTopRated: async (mediaType: 'movie' | 'tv' = 'movie') => {
        const response = await api.get<{ results: Movie[] }>(`/${mediaType}/top_rated`);
        return response.data.results;
    },

    // Get Movies by Genre
    getByGenre: async (genreId: number, mediaType: 'movie' | 'tv' = 'movie', page: number = 1) => {
        const response = await api.get<{ results: Movie[] }>(`/discover/${mediaType}`, {
            params: {
                with_genres: genreId,
                sort_by: 'popularity.desc',
                page,
            },
        });
        return response.data.results;
    },

    // Get Action Movies
    getActionMovies: async () => {
        return tmdbService.getByGenre(28, 'movie');
    },

    // Get Comedy Movies
    getComedyMovies: async () => {
        return tmdbService.getByGenre(35, 'movie');
    },

    // Get Horror Movies
    getHorrorMovies: async () => {
        return tmdbService.getByGenre(27, 'movie');
    },

    // Get Romance Movies
    getRomanceMovies: async () => {
        return tmdbService.getByGenre(10749, 'movie');
    },

    // Get Documentaries
    getDocumentaries: async () => {
        return tmdbService.getByGenre(99, 'movie');
    },

    // Get Thriller Movies
    getThrillerMovies: async () => {
        return tmdbService.getByGenre(53, 'movie');
    },

    // Get Animated Movies
    getAnimatedMovies: async () => {
        return tmdbService.getByGenre(16, 'movie');
    },

    // Get Sci-Fi Movies
    getSciFiMovies: async () => {
        return tmdbService.getByGenre(878, 'movie');
    },

    // Search Movies & TV Shows
    searchMulti: async (query: string) => {
        const response = await api.get<{ results: Movie[] }>('/search/multi', {
            params: {
                query,
                include_adult: false,
            },
        });
        return response.data.results;
    },

    // Get Movie/TV Show Details
    getDetails: async (id: number, mediaType: 'movie' | 'tv' = 'movie') => {
        const response = await api.get<MovieDetails>(`/${mediaType}/${id}`);
        return response.data;
    },

    getMovie: async (id: number) => {
        return tmdbService.getDetails(id, 'movie');
    },

    getTvShow: async (id: number) => {
        return tmdbService.getDetails(id, 'tv');
    },

    // Get Videos (Trailers, Teasers)
    getVideos: async (id: number, mediaType: 'movie' | 'tv' = 'movie') => {
        const response = await api.get<VideosResponse>(`/${mediaType}/${id}/videos`);
        return response.data.results;
    },

    // Get Similar Movies/Shows
    getSimilar: async (id: number, mediaType: 'movie' | 'tv' = 'movie') => {
        const response = await api.get<{ results: Movie[] }>(`/${mediaType}/${id}/similar`);
        return response.data.results;
    },

    // Get Recommendations
    getRecommendations: async (id: number, mediaType: 'movie' | 'tv' = 'movie') => {
        const response = await api.get<{ results: Movie[] }>(`/${mediaType}/${id}/recommendations`);
        return response.data.results;
    },

    // Get Credits (Cast & Crew)
    getCredits: async (id: number, mediaType: 'movie' | 'tv' = 'movie') => {
        const response = await api.get<Credits>(`/${mediaType}/${id}/credits`);
        return response.data;
    },

    // Get Popular Movies
    getPopular: async (mediaType: 'movie' | 'tv' = 'movie', page: number = 1) => {
        const response = await api.get<{ results: Movie[] }>(`/${mediaType}/popular`, {
            params: { page },
        });
        return response.data.results;
    },

    // Get Now Playing (Movies in theaters)
    getNowPlaying: async () => {
        const response = await api.get<{ results: Movie[] }>('/movie/now_playing');
        return response.data.results;
    },

    // Get Upcoming Movies
    getUpcoming: async () => {
        const response = await api.get<{ results: Movie[] }>('/movie/upcoming');
        return response.data.results;
    },

    // Get TV Shows Airing Today
    getAiringToday: async () => {
        const response = await api.get<{ results: Movie[] }>('/tv/airing_today');
        return response.data.results;
    },

    // Get Movie Genres List
    getMovieGenres: async () => {
        const response = await api.get<GenresResponse>('/genre/movie/list');
        return response.data.genres;
    },

    // Get TV Genres List
    getTVGenres: async () => {
        const response = await api.get<GenresResponse>('/genre/tv/list');
        return response.data.genres;
    },

    // Get Watch Providers (OTT Availability)
    getWatchProviders: async (id: number, mediaType: 'movie' | 'tv' = 'movie', country: string = 'US') => {
        const response = await api.get<WatchProvidersResponse>(`/${mediaType}/${id}/watch/providers`);
        return response.data.results[country];
    },

    // Get External IDs (IMDb, etc.)
    getExternalIds: async (id: number, mediaType: 'movie' | 'tv' = 'movie') => {
        const response = await api.get<ExternalIds>(`/${mediaType}/${id}/external_ids`);
        return response.data;
    },
    // Get Content by Language
    getByLanguage: async (language: string, mediaType: 'movie' | 'tv' = 'movie', page: number = 1) => {
        const response = await api.get<{ results: Movie[] }>(`/discover/${mediaType}`, {
            params: {
                with_original_language: language,
                sort_by: 'popularity.desc',
                page,
            },
        });
        return response.data.results;
    },

    // Get Content by Country
    getByCountry: async (country: string, mediaType: 'movie' | 'tv' = 'movie', page: number = 1) => {
        const response = await api.get<{ results: Movie[] }>(`/discover/${mediaType}`, {
            params: {
                with_origin_country: country,
                sort_by: 'popularity.desc',
                page,
            },
        });
        return response.data.results;
    },
};

export default tmdbService;
