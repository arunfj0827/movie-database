import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { MyListItem, Movie } from '../types';
import { backendService } from '../services/api';
import tmdbService from '../services/tmdb';
import { useProfiles } from './useProfiles';

interface MyListContextType {
    myList: MyListItem[];
    addToList: (movie: Movie) => void;
    removeFromList: (movieId: number) => void;
    isInList: (movieId: number) => boolean;
    toggleList: (movie: Movie) => void;
}

const MyListContext = createContext<MyListContextType | undefined>(undefined);

export const MyListProvider = ({ children }: { children: ReactNode }) => {
    const [myList, setMyList] = useState<MyListItem[]>([]);
    const { activeProfile } = useProfiles();

    // Fetch list when active profile changes
    useEffect(() => {
        const fetchList = async () => {
            if (activeProfile && activeProfile.myList) {
                try {
                    // activeProfile.myList is an array of content IDs
                    // We need to fetch details for each ID
                    const promises = activeProfile.myList.map(async (id) => {
                        try {
                            // Try fetching as movie first
                            const movie = await tmdbService.getMovie(parseInt(id));
                            return { movie: movie as unknown as Movie, addedAt: Date.now() };
                        } catch (e) {
                            try {
                                // Try as TV show
                                const tv = await tmdbService.getTvShow(parseInt(id));
                                return { movie: tv as unknown as Movie, addedAt: Date.now() };
                            } catch (e2) {
                                return null;
                            }
                        }
                    });

                    const results = await Promise.all(promises);
                    const validItems = results.filter((item): item is MyListItem => item !== null);
                    setMyList(validItems);
                } catch (error) {
                    console.error('Error fetching my list:', error);
                }
            } else {
                setMyList([]);
            }
        };

        fetchList();
    }, [activeProfile]);

    const addToList = async (movie: Movie) => {
        if (!activeProfile?._id) {
            console.error('No active profile found for addToList');
            return;
        }

        console.log('Adding to list:', movie.id, 'Profile:', activeProfile._id);

        // Optimistic update
        setMyList((prev) => {
            if (prev.some((item) => item.movie.id === movie.id)) return prev;
            return [...prev, { movie, addedAt: Date.now() }];
        });

        try {
            await backendService.addToMyList(activeProfile._id, movie.id.toString());
            console.log('Successfully added to backend list');
        } catch (error) {
            console.error('Error adding to list:', error);
            // Revert on error (optional, but good practice)
        }
    };

    const removeFromList = async (movieId: number) => {
        if (!activeProfile?._id) return;

        // Optimistic update
        setMyList((prev) => prev.filter((item) => item.movie.id !== movieId));

        try {
            await backendService.removeFromMyList(activeProfile._id, movieId.toString());
        } catch (error) {
            console.error('Error removing from list:', error);
        }
    };

    const isInList = (movieId: number): boolean => {
        return myList.some((item) => item.movie.id === movieId);
    };

    const toggleList = (movie: Movie) => {
        if (isInList(movie.id)) {
            removeFromList(movie.id);
        } else {
            addToList(movie);
        }
    };

    return (
        <MyListContext.Provider
            value={{
                myList,
                addToList,
                removeFromList,
                isInList,
                toggleList,
            }}
        >
            {children}
        </MyListContext.Provider>
    );
};

export const useMyList = () => {
    const context = useContext(MyListContext);
    if (context === undefined) {
        throw new Error('useMyList must be used within a MyListProvider');
    }
    return context;
};
