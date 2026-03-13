import express, { Application, Request, Response, NextFunction } from 'express';
// import cors from 'cors';
// import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import { connectDB } from './config/database';
import authRoutes from './routes/auth.routes';
import profileRoutes from './routes/profile.routes';
import searchRoutes from './routes/search.routes';
import { checkConnection } from './config/es.client';
import { createIndex } from './services/search.service';

// Load environment variables
dotenv.config();

const app: Application = express();
const PORT = 5001; // process.env.PORT || 5001;

// Connect to MongoDB
connectDB();

// Check Elasticsearch connection and create index
checkConnection().then((connected) => {
    if (connected) {
        createIndex();
    }
});

// CORS configuration
/*
const corsOptions = {
    origin: '*',
    credentials: true,
    optionsSuccessStatus: 200,
};
*/

// app.use(cors(corsOptions));
app.use((_req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, Authorization");
    res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");

    if (_req.method === 'OPTIONS') {
        res.sendStatus(200);
    } else {
        next();
    }
});

// Body parser middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate limiting - 100 requests per 15 minutes per IP
/*
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per windowMs
    message: 'Too many requests from this IP, please try again later.',
    standardHeaders: true,
    legacyHeaders: false,
});
*/

// app.use('/api/', limiter);

// Health check endpoint
app.get('/health', (_req: Request, res: Response) => {
    res.status(200).json({
        status: 'ok',
        message: 'Netflix Clone API is running',
        timestamp: new Date().toISOString()
    });
});

// API Routes
console.log('Registering routes...');
app.use('/api/auth', authRoutes);
app.use('/api/profiles', (_req, _res, next) => {
    console.log('Request to /api/profiles');
    next();
}, profileRoutes);
app.use('/api/search', searchRoutes);

// 404 handler
app.use((_req: Request, res: Response) => {
    res.status(404).json({ error: 'Route not found' });
});

// Global error handler
app.use((error: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error('Error:', error);
    res.status(500).json({
        error: 'Internal server error',
        message: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`🔗 API URL: http://localhost:${PORT}`);
    console.log(`🎯 Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:3000'}`);
});

export default app;
