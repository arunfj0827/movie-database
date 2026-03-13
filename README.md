# Netflix Clone - Full-Stack Application

A full-stack Netflix clone with secure authentication, built with React, TypeScript, Express, and MongoDB.

## 🚀 Features

- **Secure Authentication**
  - User registration and login
  - JWT token-based authentication
  - Bcrypt password hashing
  - Duplicate email checking
  - Session persistence

- **Backend API**
  - Express.js REST API
  - MongoDB database
  - Input validation
  - Rate limiting
  - CORS protection

- **Frontend**
  - React with TypeScript
  - Responsive Netflix-style UI
  - Protected routes
  - Loading states
  - Error handling

## 📋 Prerequisites

Before running this application, make sure you have:

- **Node.js** (v16 or higher)
- **npm** or **yarn**
- **MongoDB** (local installation or MongoDB Atlas account)

## 🛠️ Installation & Setup

### 1. Install MongoDB (Choose one option)

**Option A: Local MongoDB**
- Download and install MongoDB from [https://www.mongodb.com/try/download/community](https://www.mongodb.com/try/download/community)
- Start MongoDB service

**Option B: MongoDB Atlas (Cloud - Recommended)**
- Create free account at [https://www.mongodb.com/cloud/atlas/register](https://www.mongodb.com/cloud/atlas/register)
- Create a new cluster
- Get your connection string

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create/Edit .env file
#   - Update MONGODB_URI with your MongoDB connection string
#   - Change JWT_SECRET to a secure random string (min 32 characters)
#   - Verify other settings

# Example .env:
# NODE_ENV=development
# PORT=5000
# MONGODB_URI=mongodb://localhost:27017/netflix-clone
# (or your MongoDB Atlas connection string)
# JWT_SECRET=your-very-secure-random-secret-key-min-32-chars
# JWT_EXPIRES_IN=7d
# FRONTEND_URL=http://localhost:3001

# Start backend server
npm run dev
```

The backend API will run on `http://localhost:5000`

### 3. Frontend Setup

```bash
# Navigate to frontend directory  
cd netflix-clone

# Install axios (if not already installed)
npm install axios

# Create .env file from example
copy .env.example .env

# Edit .env and verify:
# VITE_API_URL=http://localhost:5000

# Start frontend development server
npm run dev
```

The frontend will run on `http://localhost:3001`

## 🎯 Usage

1. **Open your browser** and navigate to `http://localhost:3001`

2. **Sign Up**
   - Click "Sign up now"
   - Enter your email and password (min 6 characters)
   - Click "Sign Up"
   - You'll be automatically logged in

3. **Login**
   - Enter your email and password
   - Click "Sign In"

4. **Browse Content**
   - Select a profile
   - Browse movies and TV shows
   - Add to your list
   - Watch content

5. **Logout**
   - Click your profile icon
   - Click "Sign Out"

## 🔒 Security Features

- **Password Hashing**: All passwords are hashed using bcrypt with 10 salt rounds
- **JWT Authentication**: Secure token-based authentication with expiration
- **Input Validation**: Server-side validation using express-validator
- **Rate Limiting**: 100 requests per 15 minutes per IP
- **CORS Protection**: Restricted to frontend origin only
- **Duplicate Prevention**: Checks for existing emails during registration
- **SQL Injection Protection**: MongoDB using Mongoose ORM
- **XSS Protection**: Input sanitization

## 📁 Project Structure

```
netflix-clone/
├── backend/                # Express API server
│   ├── src/
│   │   ├── config/        # Database configuration
│   │   ├── controllers/   # Request handlers
│   │   ├── middleware/    # Auth & validation
│   │   ├── models/        # MongoDB models
│   │   ├── routes/        # API routes
│   │   ├── utils/         # JWT utilities
│   │   └── server.ts      # Server entry point
│   ├── .env              # Environment variables
│   ├── package.json
│   └── tsconfig.json
│
├── netflix-clone/         # React frontend
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── hooks/        # useAuth hook
│   │   ├── pages/        # Page components
│   │   ├── services/     # API services
│   │   ├── types/        # TypeScript types
│   │   └── utils/        # Utilities
│   ├── .env             # Frontend env variables
│   ├── package.json
│   └── vite.config.ts
```

## 🌐 API Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/register` | Register new user | No |
| POST | `/api/auth/login` | Login user | No |
| GET | `/api/auth/verify` | Verify JWT token | Yes |
| POST | `/api/auth/logout` | Logout user | Yes |
| GET | `/health` | Health check | No |

## 🧪 Testing

### Test Registration
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123"}'
```

### Test Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123"}'
```

## 🐛 Troubleshooting

**Backend won't start**
- Check if MongoDB is running
- Verify `.env` file exists and has correct values
- Check if port 5000 is available

**Frontend can't connect to backend**
- Ensure backend is running on port 5000
- Check `.env` file has `VITE_API_URL=http://localhost:5000`
- Verify CORS settings in backend

**Authentication not working**
- Clear browser localStorage
- Check browser console for errors
- Verify JWT_SECRET is set in backend `.env`

## 📝 Environment Variables

### Backend (.env)
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_secret_key_min_32_characters
JWT_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:3001
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:5000
```

## 🚀 Deployment

For production deployment:

1. Set `NODE_ENV=production`
2. Use a strong, random JWT_SECRET (min 32 characters)
3. Use MongoDB Atlas or managed MongoDB
4. Enable HTTPS
5. Set secure CORS policies
6. Use environment-specific `.env` files
7. Build frontend: `npm run build`
8. Deploy backend to services like Heroku, Railway, or AWS
9. Deploy frontend to Vercel, Netlify, or Cloudflare Pages

## 📄 License

This is a demo project for educational purposes.

## 🤝 Contributing

This is a personal project, but suggestions are welcome!

---

**Note**: This application uses real backend authentication with MongoDB. All passwords are securely hashed and stored. Do not use weak passwords in production!
