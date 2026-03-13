import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const Login = () => {
    const [isSignUp, setIsSignUp] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login, signup, loginAsGuest } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        if (!email || !password) {
            setError('Please fill in all fields');
            setLoading(false);
            return;
        }

        if (isSignUp && password.length < 6) {
            setError('Password must be at least 6 characters');
            setLoading(false);
            return;
        }

        try {
            if (isSignUp) {
                await signup(email, password);
            } else {
                await login(email, password);
            }
            navigate('/profiles');
        } catch (error: any) {
            setError(error.message || 'An error occurred');
        } finally {
            setLoading(false);
        }
    };

    const toggleMode = () => {
        setIsSignUp(!isSignUp);
        setError('');
        setEmail('');
        setPassword('');
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-black via-netflix-black to-black flex items-center justify-center px-4">
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-10">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(229,9,20,0.2),transparent_50%)]" />
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative z-10 w-full max-w-md"
            >
                {/* MOVIEBASE Logo */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-8"
                >
                    <h1 className="text-gray-200 text-5xl font-bold tracking-tight">
                        MOVIEBASE
                    </h1>
                </motion.div>

                {/* Login Form */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.1 }}
                    className="bg-black/70 backdrop-blur-sm rounded-lg p-8 md:p-12 shadow-2xl border border-gray-800"
                >
                    <h2 className="text-3xl font-semibold mb-8">
                        {isSignUp ? 'Sign Up' : 'Sign In'}
                    </h2>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Email Input */}
                        <div>
                            <input
                                type="email"
                                placeholder="Email address"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                disabled={loading}
                                className="w-full px-5 py-4 bg-gray-800/50 border border-gray-700 rounded focus:outline-none focus:border-gray-300 transition-colors text-white placeholder-gray-500 disabled:opacity-50"
                            />
                        </div>

                        {/* Password Input */}
                        <div>
                            <input
                                type="password"
                                placeholder="Password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                disabled={loading}
                                className="w-full px-5 py-4 bg-gray-800/50 border border-gray-700 rounded focus:outline-none focus:border-gray-300 transition-colors text-white placeholder-gray-500 disabled:opacity-50"
                            />
                            {isSignUp && (
                                <p className="text-xs text-gray-500 mt-2">
                                    Password must be at least 6 characters
                                </p>
                            )}
                        </div>

                        {/* Error Message */}
                        {error && (
                            <motion.div
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="bg-gray-700/40 border border-gray-500 text-gray-100 px-4 py-3 rounded text-sm"
                            >
                                {error}
                            </motion.div>
                        )}

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-gray-300 hover:bg-gray-200 text-black font-semibold py-4 rounded transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                        >
                            {loading ? (
                                <span className="flex items-center justify-center">
                                    <svg className="animate-spin h-5 w-5 mr-3" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                    </svg>
                                    {isSignUp ? 'Creating Account...' : 'Signing In...'}
                                </span>
                            ) : (
                                isSignUp ? 'Sign Up' : 'Sign In'
                            )}
                        </button>
                    </form>

                    {/* Guest Access */}
                    <div className="mt-6">
                        <button
                            onClick={() => {
                                loginAsGuest();
                                navigate('/profiles');
                            }}
                            disabled={loading}
                            className="w-full bg-gray-700 hover:bg-gray-600 text-white font-semibold py-4 rounded transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Continue as Guest
                        </button>
                    </div>

                    {/* Toggle Sign In/Sign Up */}
                    <div className="mt-8 text-gray-400 text-center">
                        <p>
                            {isSignUp
                                ? 'Already have an account? '
                                : <><span>New to </span><span className="text-gray-200">MOVIEBASE</span><span>? </span></>}
                            <button
                                onClick={toggleMode}
                                disabled={loading}
                                className="text-white hover:underline ml-1 disabled:opacity-50"
                            >
                                {isSignUp ? 'Sign in now' : 'Sign up now'}
                            </button>
                            .
                        </p>
                    </div>

                    {/* Security Info */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.5 }}
                        className="mt-8 pt-6 border-t border-gray-800"
                    >
                        <p className="text-xs text-gray-500 text-center">
                            🔒 Your data is secured with industry-standard encryption.
                            All passwords are hashed and stored securely.
                        </p>
                    </motion.div>
                </motion.div>
            </motion.div>
        </div>
    );
};

export default Login;

