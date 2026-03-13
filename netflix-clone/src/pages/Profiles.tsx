import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useProfiles } from '../hooks/useProfiles';
import { Profile } from '../types';

const AVATARS = [
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Aneka',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Zack',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Midnight',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Luna',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Shadow',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Gracie',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Molly',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Coco',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Simba'
];

const Profiles = () => {
    const { profiles, selectProfile, addProfile, deleteProfile, loading } = useProfiles();
    const navigate = useNavigate();
    const [isManaging, setIsManaging] = useState(false);
    const [showAddModal, setShowAddModal] = useState(false);
    const [newProfileName, setNewProfileName] = useState('');
    const [selectedAvatar, setSelectedAvatar] = useState(AVATARS[0]);

    const handleProfileClick = (profile: Profile) => {
        if (isManaging) {
            // In manage mode, maybe show edit modal? For now just delete confirmation
            if (window.confirm(`Delete profile ${profile.name}?`)) {
                deleteProfile(profile._id || profile.id!);
            }
        } else {
            selectProfile(profile);
            navigate('/');
        }
    };

    const handleAddProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        console.log('Submitting new profile:', newProfileName);
        if (!newProfileName.trim()) return;

        try {
            await addProfile({
                name: newProfileName,
                avatar: selectedAvatar,
                isKids: false,
            });
            console.log('Profile added successfully');
            setShowAddModal(false);
            setNewProfileName('');
            setSelectedAvatar(AVATARS[0]);
        } catch (error) {
            console.error('Failed to add profile:', error);
            alert('Failed to create profile. Please check the console for details.');
        }
    };

    if (loading) {
        return <div className="min-h-screen bg-netflix-black flex items-center justify-center text-white">Loading...</div>;
    }

    return (
        <div className="min-h-screen bg-netflix-black flex items-center justify-center px-4 relative">
            <div className="text-center z-10">
                <motion.h1
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-4xl md:text-6xl font-medium mb-12 text-white"
                >
                    {isManaging ? 'Manage Profiles' : "Who's watching?"}
                </motion.h1>

                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="flex flex-wrap justify-center gap-6 md:gap-8"
                >
                    {profiles.map((profile, index) => (
                        <motion.div
                            key={profile._id || profile.id}
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.1 * index }}
                            className="flex flex-col items-center group cursor-pointer relative"
                            onClick={() => handleProfileClick(profile)}
                        >
                            <div className="profile-avatar relative">
                                <div className={`w-24 h-24 md:w-32 md:h-32 bg-transparent rounded overflow-hidden border-2 ${isManaging ? 'border-gray-400 opacity-80' : 'border-transparent group-hover:border-white'}`}>
                                    <img
                                        src={profile.avatar}
                                        alt={profile.name}
                                        className="w-full h-full object-cover"
                                        onError={(e) => {
                                            // Fallback if it's an old emoji avatar or broken link
                                            if (!profile.avatar.startsWith('http')) {
                                                (e.target as HTMLImageElement).style.display = 'none';
                                                (e.target as HTMLImageElement).parentElement!.innerText = profile.avatar;
                                            }
                                        }}
                                    />
                                </div>
                                {isManaging && (
                                    <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 rounded">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                        </svg>
                                    </div>
                                )}
                            </div>
                            <h2 className="mt-4 text-gray-400 group-hover:text-white text-lg font-medium transition-colors">
                                {profile.name}
                            </h2>
                        </motion.div>
                    ))}

                    {/* Add Profile Button */}
                    {!isManaging && profiles.length < 5 && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.1 * profiles.length }}
                            className="flex flex-col items-center group cursor-pointer"
                            onClick={() => setShowAddModal(true)}
                        >
                            <div className="profile-avatar">
                                <div className="w-24 h-24 md:w-32 md:h-32 bg-transparent border-2 border-gray-600 group-hover:border-white rounded flex items-center justify-center">
                                    <svg
                                        className="h-16 w-16 text-gray-600 group-hover:text-white transition-colors"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M12 4v16m8-8H4"
                                        />
                                    </svg>
                                </div>
                            </div>
                            <h2 className="mt-4 text-gray-400 group-hover:text-white text-lg font-medium transition-colors">
                                Add Profile
                            </h2>
                        </motion.div>
                    )}
                </motion.div>

                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="mt-12"
                >
                    <button
                        onClick={() => setIsManaging(!isManaging)}
                        className={`px-6 py-2 border-2 ${isManaging ? 'bg-white text-black border-white' : 'border-gray-600 text-gray-400 hover:border-white hover:text-white'} transition-colors text-lg tracking-wider uppercase`}
                    >
                        {isManaging ? 'Done' : 'Manage Profiles'}
                    </button>
                </motion.div>
            </div>

            {/* Add Profile Modal */}
            <AnimatePresence>
                {showAddModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-4"
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-[#141414] p-8 rounded-lg max-w-2xl w-full border border-gray-800"
                        >
                            <h2 className="text-3xl font-medium text-white mb-2">Add Profile</h2>
                            <p className="text-gray-400 mb-8">Add a profile for another person watching <span className="text-gray-200">MOVIEBASE</span>.</p>

                            <form onSubmit={handleAddProfile} className="flex flex-col md:flex-row gap-8 items-start">
                                <div className="flex-shrink-0">
                                    <div className="w-32 h-32 bg-transparent rounded overflow-hidden mb-4 border-2 border-white">
                                        <img src={selectedAvatar} alt="Selected Avatar" className="w-full h-full object-cover" />
                                    </div>
                                    <div className="grid grid-cols-5 gap-2">
                                        {AVATARS.map(avatar => (
                                            <button
                                                key={avatar}
                                                type="button"
                                                onClick={() => setSelectedAvatar(avatar)}
                                                className={`w-10 h-10 rounded-full overflow-hidden hover:scale-110 transition-transform ${selectedAvatar === avatar ? 'ring-2 ring-white scale-110' : 'opacity-70 hover:opacity-100'}`}
                                            >
                                                <img src={avatar} alt="Avatar option" className="w-full h-full object-cover" />
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="flex-grow w-full">
                                    <input
                                        type="text"
                                        placeholder="Name"
                                        value={newProfileName}
                                        onChange={(e) => setNewProfileName(e.target.value)}
                                        className="w-full bg-[#333] text-white px-4 py-3 rounded border border-transparent focus:border-white focus:outline-none mb-6"
                                        autoFocus
                                    />
                                    <div className="flex gap-4">
                                        <button
                                            type="submit"
                                            className="px-6 py-2 bg-white text-black font-medium hover:bg-red-600 hover:text-white transition-colors border border-white hover:border-red-600"
                                        >
                                            Continue
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setShowAddModal(false)}
                                            className="px-6 py-2 border border-gray-600 text-gray-400 hover:border-white hover:text-white transition-colors"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </div>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Profiles;
