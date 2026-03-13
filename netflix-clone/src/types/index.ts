export interface Movie {
    id: number;
    title?: string;
    name?: string;
    original_title?: string;
    original_name?: string;
    overview: string;
    poster_path: string | null;
    backdrop_path: string | null;
    media_type?: 'movie' | 'tv';
    adult: boolean;
    original_language: string;
    genre_ids: number[];
    popularity: number;
    release_date?: string;
    first_air_date?: string;
    vote_average: number;
    vote_count: number;
    video?: boolean;
}

export interface MovieDetails extends Movie {
    genres: Genre[];
    runtime?: number;
    episode_run_time?: number[];
    seasons?: Season[];
    number_of_seasons?: number;
    number_of_episodes?: number;
    status: string;
    tagline?: string;
    production_companies: ProductionCompany[];
    budget?: number;
    revenue?: number;
    homepage?: string;
}

export interface Genre {
    id: number;
    name: string;
}

export interface Video {
    id: string;
    key: string;
    name: string;
    site: string;
    type: string;
    official: boolean;
    published_at: string;
}

export interface VideosResponse {
    id: number;
    results: Video[];
}

export interface Season {
    id: number;
    name: string;
    overview: string;
    poster_path: string | null;
    season_number: number;
    episode_count: number;
    air_date: string;
}

export interface Episode {
    id: number;
    name: string;
    overview: string;
    still_path: string | null;
    episode_number: number;
    season_number: number;
    air_date: string;
    runtime: number;
    vote_average: number;
}

export interface ProductionCompany {
    id: number;
    name: string;
    logo_path: string | null;
    origin_country: string;
}

export interface Cast {
    id: number;
    name: string;
    character: string;
    profile_path: string | null;
    order: number;
}

export interface Crew {
    id: number;
    name: string;
    job: string;
    department: string;
    profile_path: string | null;
}

export interface Credits {
    id: number;
    cast: Cast[];
    crew: Crew[];
}

export interface WatchProgress {
    movieId: number;
    progress: number; // 0-100
    timestamp: number;
    duration: number;
}

export interface Profile {
    id?: string;
    _id?: string;
    name: string;
    avatar: string;
    isKids: boolean;
    searchHistory?: string[];
    myList?: string[];
    watchHistory?: {
        contentId: string;
        progress: number;
        duration: number;
        lastWatched: string;
    }[];
}

export interface MyListItem {
    movie: Movie;
    addedAt: number;
}

export interface WatchProvider {
    logo_path: string;
    provider_id: number;
    provider_name: string;
    display_priority: number;
}

export interface WatchProviders {
    link?: string;
    flatrate?: WatchProvider[]; // Subscription streaming
    rent?: WatchProvider[];
    buy?: WatchProvider[];
}

export interface WatchProvidersResponse {
    id: number;
    results: {
        [countryCode: string]: WatchProviders;
    };
}

export interface ExternalIds {
    imdb_id?: string;
    facebook_id?: string;
    instagram_id?: string;
    twitter_id?: string;
}

export interface GenresResponse {
    genres: Genre[];
}

export interface User {
    id: string;
    email: string;
    createdAt: number;
}

export interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
}

/** A single scene chip returned by the AI Scene Analysis service. */
export interface SceneChip {
    /** Short label with emoji, e.g. "🔥 Car Chase" */
    label: string;
    /** Seconds from the start of the video to seek to */
    timestamp: number;
}
