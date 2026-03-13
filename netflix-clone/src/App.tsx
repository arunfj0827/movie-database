import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Nav from './components/Nav';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Home from './pages/Home';
import Browse from './pages/Browse';
import Categories from './pages/Categories';
import MyList from './pages/MyList';
import Search from './pages/Search';
import Profiles from './pages/Profiles';
import { useAuth } from './hooks/useAuth';
import './index.css';

function App() {
    const { isAuthenticated, loading } = useAuth();

    // Show loading screen while verifying token
    if (loading) {
        return (
            <div className="min-h-screen bg-netflix-black flex items-center justify-center">
                <div className="text-center">
                    <h1 className="text-gray-200 text-5xl font-bold tracking-tight mb-4">
                        MOVIEBASE
                    </h1>
                    <div className="flex items-center justify-center">
                        <svg className="animate-spin h-8 w-8 text-gray-300" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <Router>
            <div className="App">
                <Routes>
                    {/* Login Route - No Protection */}
                    <Route
                        path="/login"
                        element={
                            isAuthenticated ? <Navigate to="/profiles" replace /> : <Login />
                        }
                    />

                    {/* Profiles Route - Protected, No Nav/Footer */}
                    <Route
                        path="/profiles"
                        element={
                            <ProtectedRoute>
                                <Profiles />
                            </ProtectedRoute>
                        }
                    />

                    {/* Main Routes - Protected, With Nav/Footer */}
                    <Route
                        path="/*"
                        element={
                            <ProtectedRoute>
                                <>
                                    <Nav />
                                    <Routes>
                                        <Route path="/" element={<Home />} />
                                        <Route path="/browse" element={<Browse />} />
                                        <Route path="/categories" element={<Categories />} />
                                        <Route path="/my-list" element={<MyList />} />
                                        <Route path="/search" element={<Search />} />
                                    </Routes>
                                    <Footer />
                                </>
                            </ProtectedRoute>
                        }
                    />
                </Routes>
            </div>
        </Router>
    );
}

export default App;

