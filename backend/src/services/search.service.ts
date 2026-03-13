import client from '../config/es.client';

export interface SearchResult {
    id: string;
    title: string;
    overview: string;
    type: 'movie' | 'tv';
    poster_path: string | null;
}

const INDEX_NAME = 'netflix_content';

export const createIndex = async () => {
    try {
        const exists = await client.indices.exists({ index: INDEX_NAME });
        if (!exists) {
            await client.indices.create({
                index: INDEX_NAME,
                mappings: {
                    properties: {
                        title: { type: 'text', analyzer: 'standard' },
                        overview: { type: 'text', analyzer: 'standard' },
                        type: { type: 'keyword' },
                        genres: { type: 'keyword' },
                        release_date: { type: 'date' },
                        popularity: { type: 'float' }
                    }
                }
            });
            console.log(`Index ${INDEX_NAME} created`);
        }
    } catch (error) {
        console.error('Error creating index:', error);
    }
};

export const indexContent = async (content: any) => {
    try {
        await client.index({
            index: INDEX_NAME,
            id: content.id.toString(),
            document: {
                id: content.id,
                title: content.title || content.name,
                overview: content.overview,
                type: content.media_type || (content.title ? 'movie' : 'tv'),
                poster_path: content.poster_path,
                genres: content.genre_ids,
                release_date: content.release_date || content.first_air_date,
                popularity: content.popularity
            }
        });
    } catch (error) {
        console.error('Error indexing content:', error);
    }
};

export const searchContent = async (query: string): Promise<SearchResult[]> => {
    try {
        const result = await client.search({
            index: INDEX_NAME,
            query: {
                multi_match: {
                    query: query,
                    fields: ['title^3', 'overview'],
                    fuzziness: 'AUTO'
                }
            }
        });

        return result.hits.hits.map((hit: any) => ({
            id: hit._source.id,
            title: hit._source.title,
            overview: hit._source.overview,
            type: hit._source.type,
            poster_path: hit._source.poster_path
        }));
    } catch (error) {
        console.error('Search error:', error);
        return [];
    }
};
