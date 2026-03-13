export const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
export const TMDB_IMAGE_BASE_URL = 'https://image.tmdb.org/t/p';
export const TMDB_API_KEY = import.meta.env.VITE_TMDB_API_KEY;

// Image sizes
export const IMAGE_SIZES = {
    backdrop: {
        small: 'w780',
        medium: 'w1280',
        large: 'original',
    },
    poster: {
        small: 'w342',
        medium: 'w500',
        large: 'w780',
    },
    profile: {
        small: 'w185',
        medium: 'h632',
    },
};

// Genres
export const GENRE_MAP: Record<number, string> = {
    28: 'Action',
    12: 'Adventure',
    16: 'Animation',
    35: 'Comedy',
    80: 'Crime',
    99: 'Documentary',
    18: 'Drama',
    10751: 'Family',
    14: 'Fantasy',
    36: 'History',
    27: 'Horror',
    10402: 'Music',
    9648: 'Mystery',
    10749: 'Romance',
    878: 'Science Fiction',
    10770: 'TV Movie',
    53: 'Thriller',
    10752: 'War',
    37: 'Western',
};

// Popular genre IDs
export const GENRES = {
    ACTION: 28,
    COMEDY: 35,
    HORROR: 27,
    ROMANCE: 10749,
    DOCUMENTARY: 99,
    THRILLER: 53,
    ANIMATION: 16,
    SCIFI: 878,
};

// Helper to generate image URL
export const getImageUrl = (
    path: string | null,
    size: 'small' | 'medium' | 'large' = 'medium',
    type: 'backdrop' | 'poster' | 'profile' = 'poster'
): string => {
    if (!path) return '/placeholder.png';
    const sizes = IMAGE_SIZES[type] as any;
    const sizeStr = sizes[size] || sizes.medium || 'w500';
    return `${TMDB_IMAGE_BASE_URL}/${sizeStr}${path}`;
};

// Helper to get movie/show title
export const getTitle = (item: { title?: string; name?: string }): string => {
    return item.title || item.name || 'Untitled';
};

// Helper to get release year
export const getYear = (item: { release_date?: string; first_air_date?: string }): string => {
    const date = item.release_date || item.first_air_date;
    return date ? new Date(date).getFullYear().toString() : '';
};

// Helper to truncate text
export const truncate = (text: string, length: number): string => {
    if (text.length <= length) return text;
    return text.substring(0, length) + '...';
};

// Helper to format runtime
export const formatRuntime = (minutes: number): string => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
        return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
};

// Helper to get maturity rating
export const getMaturityRating = (adult: boolean, voteAverage: number): string => {
    if (adult) return '18+';
    if (voteAverage >= 8) return '13+';
    if (voteAverage >= 6) return '7+';
    return 'All';
};
