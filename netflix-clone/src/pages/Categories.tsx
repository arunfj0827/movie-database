import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Genre } from '../types';
import tmdbService from '../services/tmdb';

const Categories = () => {
    const [movieGenres, setMovieGenres] = useState<Genre[]>([]);
    const [tvGenres, setTVGenres] = useState<Genre[]>([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchGenres = async () => {
            try {
                const [movieGenresData, tvGenresData] = await Promise.all([
                    tmdbService.getMovieGenres(),
                    tmdbService.getTVGenres(),
                ]);
                setMovieGenres(movieGenresData);
                setTVGenres(tvGenresData);
            } catch (error) {
                console.error('Error fetching genres:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchGenres();
    }, []);

    const handleGenreClick = (genreId: number, genreName: string, type: 'movie' | 'tv') => {
        navigate(`/browse?type=${type}&genre=${genreId}&title=${encodeURIComponent(genreName)}`);
    };

    const languages = [
        { code: 'en', name: 'English' },
        { code: 'hi', name: 'Hindi' },
        { code: 'ta', name: 'Tamil' },
        { code: 'ko', name: 'Korean' },
        { code: 'es', name: 'Spanish' },
        { code: 'fr', name: 'French' },
        { code: 'ja', name: 'Japanese' },
        { code: 'it', name: 'Italian' },
        { code: 'de', name: 'German' },
    ];

    const countries = [
        { code: 'US', name: 'United States' },
        { code: 'IN', name: 'India' },
        { code: 'KR', name: 'South Korea' },
        { code: 'GB', name: 'United Kingdom' },
        { code: 'FR', name: 'France' },
        { code: 'JP', name: 'Japan' },
        { code: 'ES', name: 'Spain' },
        { code: 'DE', name: 'Germany' },
    ];

    const handleLanguageClick = (langCode: string) => {
        navigate(`/browse?type=movie&language=${langCode}`);
    };

    const handleCountryClick = (countryCode: string) => {
        navigate(`/browse?type=movie&country=${countryCode}`);
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-netflix-black flex items-center justify-center">
                <div className="text-center">
                    <div className="inline-block animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-gray-300"></div>
                    <p className="text-gray-400 mt-4">Loading categories...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-netflix-black pt-24 px-4 md:px-12 lg:px-16 pb-20">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-7xl mx-auto"
            >
                <h1 className="text-4xl md:text-5xl font-bold mb-8">Browse by Category</h1>
                <p className="text-gray-400 mb-12">Explore movies and TV shows by genre, language, or country</p>

                {/* Movie Genres */}
                <div className="mb-16">
                    <h2 className="text-2xl md:text-3xl font-bold mb-6 text-gray-200">Movies</h2>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                        {movieGenres.map((genre, index) => (
                            <motion.div
                                key={genre.id}
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: index * 0.05 }}
                                onClick={() => handleGenreClick(genre.id, genre.name, 'movie')}
                                className="aspect-video bg-gradient-to-br from-gray-300/20 to-netflix-black border border-gray-400/30 rounded-lg flex items-center justify-center cursor-pointer group hover:from-gray-300/40 hover:border-gray-300 hover:scale-105 transition-all duration-300"
                            >
                                <span className="text-lg md:text-xl font-bold text-center px-4 group-hover:scale-110 transition-transform">
                                    {genre.name}
                                </span>
                            </motion.div>
                        ))}
                    </div>
                </div>

                {/* TV Genres */}
                <div className="mb-16">
                    <h2 className="text-2xl md:text-3xl font-bold mb-6 text-gray-200">TV Shows</h2>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                        {tvGenres.map((genre, index) => (
                            <motion.div
                                key={genre.id}
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: index * 0.05 }}
                                onClick={() => handleGenreClick(genre.id, genre.name, 'tv')}
                                className="aspect-video bg-gradient-to-br from-gray-300/20 to-netflix-black border border-gray-400/30 rounded-lg flex items-center justify-center cursor-pointer group hover:from-gray-300/40 hover:border-gray-300 hover:scale-105 transition-all duration-300"
                            >
                                <span className="text-lg md:text-xl font-bold text-center px-4 group-hover:scale-110 transition-transform">
                                    {genre.name}
                                </span>
                            </motion.div>
                        ))}
                    </div>
                </div>

                {/* Languages */}
                <div className="mb-16">
                    <h2 className="text-2xl md:text-3xl font-bold mb-6 text-gray-200">Browse by Language</h2>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                        {languages.map((lang, index) => (
                            <motion.div
                                key={lang.code}
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: index * 0.05 }}
                                onClick={() => handleLanguageClick(lang.code)}
                                className="aspect-video bg-gradient-to-br from-gray-300/20 to-netflix-black border border-gray-400/30 rounded-lg flex items-center justify-center cursor-pointer group hover:from-gray-300/40 hover:border-gray-300 hover:scale-105 transition-all duration-300"
                            >
                                <span className="text-lg md:text-xl font-bold text-center px-4 group-hover:scale-110 transition-transform">
                                    {lang.name}
                                </span>
                            </motion.div>
                        ))}
                    </div>
                </div>

                {/* Countries */}
                <div>
                    <h2 className="text-2xl md:text-3xl font-bold mb-6 text-gray-200">Browse by Country</h2>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                        {countries.map((country, index) => (
                            <motion.div
                                key={country.code}
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: index * 0.05 }}
                                onClick={() => handleCountryClick(country.code)}
                                className="aspect-video bg-gradient-to-br from-gray-300/20 to-netflix-black border border-gray-400/30 rounded-lg flex items-center justify-center cursor-pointer group hover:from-gray-300/40 hover:border-gray-300 hover:scale-105 transition-all duration-300"
                            >
                                <span className="text-lg md:text-xl font-bold text-center px-4 group-hover:scale-110 transition-transform">
                                    {country.name}
                                </span>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default Categories;
