# Netflix Clone

A pixel-perfect Netflix clone built with React, TypeScript, Tailwind CSS, and TMDB API integration.

## Features

- 🎬 **Dynamic Hero Banner** - Random trending content with stunning visuals
- 📺 **Multiple Content Rows** - Trending, Top Rated, Netflix Originals, by Genre
- 🔍 **Search Functionality** - Search movies and TV shows
- 📝 **My List** - Save your favorite content (persisted in localStorage)
- ▶️ **Video Playback** - Watch trailers via YouTube integration
- 📊 **Watch Progress** - Track viewing progress (Continue Watching)
- 👤 **Multi-Profile UI** - Netflix-style profile selection
- 🎨 **Premium UI/UX** - Smooth animations, hover effects, Netflix-authentic design
- 📱 **Fully Responsive** - Works on mobile, tablet, and desktop

## Tech Stack

- **Frontend:** React 18, TypeScript
- **Styling:** Tailwind CSS
- **Routing:** React Router v6
- **Animations:** Framer Motion
- **API:** TMDB (The Movie Database)
- **Video Player:** React YouTube
- **Build Tool:** Vite

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- TMDB API Key (get it from [https://www.themoviedb.org/settings/api](https://www.themoviedb.org/settings/api))

### Installation

1. Clone the repository
```bash
git clone <your-repo-url>
cd netflix-clone
```

2. Install dependencies
```bash
npm install
```

3. Create environment variables
```bash
# Copy the example file
copy .env.example .env

# Add your TMDB API key to .env
VITE_TMDB_API_KEY=your_api_key_here
```

4. Start the development server
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## Project Structure

```
src/
├── components/       # Reusable UI components
├── pages/           # Page components
├── services/        # API services (TMDB)
├── hooks/           # Custom React hooks
├── types/           # TypeScript interfaces
├── utils/           # Utility functions & constants
└── index.css        # Global styles
```

## Features Breakdown

### TMDB API Integration
- Fetches real-time movie and TV show data
- Category-based browsing (Action, Comedy, Horror, etc.)
- Search functionality
- Detailed movie information with cast and crew
- Trailer videos

### My List
- Add/remove movies to personal watchlist
- Persisted in browser localStorage
- Quick access from navigation

### Continue Watching
- Tracks viewing progress
- Resume from where you left off
- Stored in localStorage

### Video Player
- Integrated YouTube player for trailers
- Full-screen support
- Smooth modal animations

### Responsive Design
- Mobile-first approach
- Breakpoints for all screen sizes
- Touch-friendly interface

## Future Enhancements

- Java Spring Boot backend for persistent user data
- User authentication and authorization
- Real video streaming (not just trailers)
- Advanced recommendations
- Multiple language support
- Download functionality UI

## License

This is a learning project and is not affiliated with Netflix Inc.

## Credits

- Movie data provided by [TMDB](https://www.themoviedb.org/)
- Inspired by Netflix's incredible design
