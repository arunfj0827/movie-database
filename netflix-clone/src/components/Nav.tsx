import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FaSearch, FaBell, FaCaretDown } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../hooks/useAuth';

const Nav = () => {
    const [show, setShow] = useState(false);
    const [showProfileMenu, setShowProfileMenu] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();
    const { logout } = useAuth();

    useEffect(() => {
        const handleScroll = () => {
            if (window.scrollY > 100) {
                setShow(true);
            } else {
                setShow(false);
            }
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const navLinks = [
        { name: 'Home', path: '/' },
        { name: 'TV Shows', path: '/browse?type=tv' },
        { name: 'Movies', path: '/browse?type=movie' },
        { name: 'New & Popular', path: '/browse?type=trending' },
        { name: 'Categories', path: '/categories' },
        { name: 'My List', path: '/my-list' },
    ];

    const handleSignOut = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav
            className={`fixed top-0 w-full z-50 transition-all duration-500 ${show ? 'bg-netflix-black' : 'bg-gradient-to-b from-black/80 to-transparent'
                }`}
        >
            <div className="flex items-center justify-between px-4 md:px-12 py-4">
                {/* Logo */}
                <div className="flex items-center space-x-8">
                    <Link to="/" className="flex items-center">
                        <span className="text-gray-200 text-2xl md:text-3xl font-extrabold tracking-tight">
                            MOVIEBASE
                        </span>
                    </Link>

                    {/* Desktop Navigation */}
                    <ul className="hidden lg:flex space-x-6">
                        {navLinks.map((link) => (
                            <li key={link.path}>
                                <Link
                                    to={link.path}
                                    className={`text-sm font-medium transition-colors hover:text-gray-300 ${location.pathname === link.path
                                        ? 'text-white font-semibold'
                                        : 'text-gray-400'
                                        }`}
                                >
                                    {link.name}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Right Side Icons */}
                <div className="flex items-center space-x-4 md:space-x-6">
                    <Link to="/search" className="hover:text-gray-300 transition-colors">
                        <FaSearch className="h-5 w-5" />
                    </Link>

                    <button className="hover:text-gray-300 transition-colors">
                        <FaBell className="h-5 w-5" />
                    </button>

                    {/* Profile Menu */}
                    <div className="relative">
                        <button
                            onClick={() => setShowProfileMenu(!showProfileMenu)}
                            className="flex items-center space-x-2 hover:text-gray-300 transition-colors"
                        >
                            <div className="w-8 h-8 rounded bg-gray-300 flex items-center justify-center text-sm font-bold text-black">
                                U
                            </div>
                            <FaCaretDown
                                className={`h-3 w-3 transition-transform ${showProfileMenu ? 'rotate-180' : ''
                                    }`}
                            />
                        </button>

                        {/* Dropdown Menu */}
                        <AnimatePresence>
                            {showProfileMenu && (
                                <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    className="absolute right-0 mt-2 w-48 bg-black/95 border border-gray-600 rounded shadow-lg"
                                >
                                    <div className="py-2">
                                        <Link
                                            to="/profiles"
                                            className="block px-4 py-2 text-sm hover:bg-white/10 transition-colors"
                                        >
                                            Manage Profiles
                                        </Link>
                                        <Link
                                            to="/my-list"
                                            className="block px-4 py-2 text-sm hover:bg-white/10 transition-colors"
                                        >
                                            My List
                                        </Link>
                                        <div className="border-t border-gray-600 my-2"></div>
                                        <button
                                            onClick={handleSignOut}
                                            className="block w-full text-left px-4 py-2 text-sm hover:bg-white/10 transition-colors"
                                        >
                                            Sign Out
                                        </button>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Nav;
