import axios from 'axios';

const TMDB_API_KEY = process.env.TMDB_API_KEY;
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';

interface Recommendation {
    id: number;
    title: string;
    poster_path: string;
    backdrop_path: string;
    media_type: 'movie' | 'tv';
}

export const getRecommendations = async (contentId: string, type: 'movie' | 'tv'): Promise<Recommendation[]> => {
    try {
        // Content-based filtering using TMDB's recommendations endpoint
        const response = await axios.get(`${TMDB_BASE_URL}/${type}/${contentId}/recommendations`, {
            params: {
                api_key: TMDB_API_KEY,
                language: 'en-US',
                page: 1
            }
        });

        return response.data.results.map((item: any) => ({
            id: item.id,
            title: item.title || item.name,
            poster_path: item.poster_path,
            backdrop_path: item.backdrop_path,
            media_type: type
        }));
    } catch (error) {
        console.error('Error fetching recommendations:', error);
        return [];
    }
};

export const getPersonalizedRecommendations = async (history: string[]): Promise<Recommendation[]> => {
    try {
        if (!history || history.length === 0) {
            // Fallback to trending if no history
            const response = await axios.get(`${TMDB_BASE_URL}/trending/all/week`, {
                params: { api_key: TMDB_API_KEY }
            });
            return response.data.results;
        }

        // Get recommendations based on the last watched item
        const lastWatchedId = history[0];
        // Assuming history stores IDs. We need to know if it's a movie or tv show.
        // For simplicity, we'll try movie first, if 404 then tv.
        // In a real app, we should store type in history.

        try {
            return await getRecommendations(lastWatchedId, 'movie');
        } catch (e) {
            return await getRecommendations(lastWatchedId, 'tv');
        }
    } catch (error) {
        console.error('Error fetching personalized recommendations:', error);
        return [];
    }
};
