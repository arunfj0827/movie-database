import { Request, Response } from 'express';
import { searchContent } from '../services/search.service';
import axios from 'axios';

const TMDB_API_KEY = process.env.TMDB_API_KEY;
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';

/**
 * Search for movies and TV shows
 * GET /api/search?q=query
 */
export const search = async (req: Request, res: Response): Promise<void> => {
    try {
        const query = req.query.q as string;

        if (!query) {
            res.status(400).json({ error: 'Query parameter is required' });
            return;
        }

        // Try Elasticsearch first
        const esResults = await searchContent(query);

        if (esResults.length > 0) {
            res.json({ results: esResults });
            return;
        }

        // Fallback to TMDB if ES has no results (or is down/empty)
        // This ensures the app still works even if ES isn't fully populated
        const response = await axios.get(`${TMDB_BASE_URL}/search/multi`, {
            params: {
                api_key: TMDB_API_KEY,
                query: query,
                include_adult: false,
            },
        });

        res.json(response.data);
    } catch (error) {
        console.error('Search error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};
