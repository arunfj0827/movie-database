import { Request, Response } from 'express';
import { validationResult } from 'express-validator';
import User from '../models/User';
import { generateToken } from '../utils/jwt';

/**
 * Register a new user
 * POST /api/auth/register
 */
export const register = async (req: Request, res: Response): Promise<void> => {
    try {
        console.log('Register request body:', req.body);
        // Check for validation errors
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            res.status(400).json({ errors: errors.array() });
            return;
        }

        const { email, password } = req.body;

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            res.status(400).json({
                error: 'Account already exists with this email. Please login instead.'
            });
            return;
        }

        // Create new user (password will be hashed automatically by the pre-save hook)
        const user = new User({
            email,
            password,
        });

        await user.save();

        // Generate JWT token
        const token = generateToken(user._id.toString());

        // Return user data (without password) and token
        res.status(201).json({
            message: 'Account created successfully',
            user: {
                id: user._id,
                email: user.email,
                createdAt: user.createdAt,
            },
            token,
        });
    } catch (error: any) {
        console.error('Registration error:', error);
        res.status(500).json({ error: 'Server error during registration' });
    }
};

/**
 * Login user
 * POST /api/auth/login
 */
export const login = async (req: Request, res: Response): Promise<void> => {
    try {
        console.log('Login request body:', req.body);
        // Check for validation errors
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            res.status(400).json({ errors: errors.array() });
            return;
        }

        const { email, password } = req.body;

        // Find user and include password field
        const user = await User.findOne({ email }).select('+password');

        if (!user) {
            res.status(401).json({
                error: 'Invalid email or password'
            });
            return;
        }

        // Compare password
        const isPasswordValid = await user.comparePassword(password);

        if (!isPasswordValid) {
            res.status(401).json({
                error: 'Invalid email or password'
            });
            return;
        }

        // Generate JWT token
        const token = generateToken(user._id.toString());

        // Return user data (without password) and token
        res.status(200).json({
            message: 'Login successful',
            user: {
                id: user._id,
                email: user.email,
                createdAt: user.createdAt,
            },
            token,
        });
    } catch (error: any) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Server error during login' });
    }
};

/**
 * Verify token and get current user
 * GET /api/auth/verify
 */
export const verifyUser = async (req: Request, res: Response): Promise<void> => {
    try {
        // User is attached to request by auth middleware
        const user = (req as any).user;

        res.status(200).json({
            user: {
                id: user._id,
                email: user.email,
                createdAt: user.createdAt,
            },
        });
    } catch (error: any) {
        console.error('Verification error:', error);
        res.status(500).json({ error: 'Server error during verification' });
    }
};

/**
 * Logout user (optional - mainly handled on frontend)
 * POST /api/auth/logout
 */
export const logout = async (_req: Request, res: Response): Promise<void> => {
    // In a JWT-based system, logout is typically handled on the frontend
    // by removing the token from storage
    // However, we can implement token blacklisting here if needed
    res.status(200).json({ message: 'Logout successful' });
};
