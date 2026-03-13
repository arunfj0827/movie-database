# Full-Stack Netflix Clone - Setup Instructions

## ⚠️ IMPORTANT: You need MongoDB to run this application

The backend requires MongoDB to be running. You have two options:

### Option 1: Install MongoDB Locally (Recommended for Development)

1. **Download MongoDB Community Server**
   - Visit: https://www.mongodb.com/try/download/community
   - Download the installer for Windows
   - Run the installer and follow the setup wizard
   - Choose "Complete" installation
   - Install MongoDB as a Windows Service (checked by default)

2. **Verify MongoDB is Running**
   ```powershell
   # Check if MongoDB service is running
   Get-Service -Name MongoDB
   
   # It should show "Running" status
   ```

3. **Test MongoDB Connection**
   ```powershell
   # Open MongoDB shell
   mongosh
   
   # You should see a connection message
   # Type 'exit' to quit
   ```

### Option 2: Use MongoDB Atlas (Cloud - Free Tier)

1. **Create Account**
   - Go to: https://www.mongodb.com/cloud/atlas/register
   - Sign up for a free account

2. **Create a Cluster**
   - Click "Build a Database"
   - Choose "FREE" tier (M0)
   - Select a cloud provider and region close to you
   - Click "Create Cluster"

3. **Setup Database Access**
   - Go to "Database Access" in left sidebar
   - Click "Add New Database User"
   - Create username and password (save these!)
   - Give "Read and write to any database" permission

4. **Setup Network Access**
   - Go to "Network Access" in left sidebar
   - Click "Add IP Address"
   - Click "Allow Access from Anywhere" (for development)
   - Confirm

5. **Get Connection String**
   - Go to "Database" in left sidebar
   - Click "Connect" on your cluster
   - Choose "Connect your application"
   - Copy the connection string
   - It will look like:
     ```
     mongodb+srv://username:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
     ```
   - Replace `<password>` with your actual password
   - Replace `?retryWrites...` with `/netflix-clone?retryWrites=true&w=majority`

6. **Update Backend .env File**
   ```env
   MONGODB_URI=mongodb+srv://your-username:your-password@cluster0.xxxxx.mongodb.net/netflix-clone?retryWrites=true&w=majority
   ```

---

## 🚀 Quick Start (After MongoDB is Ready)

### 1. Start Backend Server

```powershell
cd backend
npm run dev
```

**Expected Output:**
```
✅ MongoDB connected successfully
📊 Database: netflix-clone
🚀 Server running on port 5000
🌍 Environment: development
🔗 API URL: http://localhost:5000
🎯 Frontend URL: http://localhost:3001
```

If you see this, great! Backend is running. Keep this terminal open.

**If you see an error about MongoDB:**
- Make sure MongoDB is installed and running
- Check your .env file has the correct MONGODB_URI
- For local MongoDB: `mongodb://localhost:27017/netflix-clone`
- For Atlas: Your Atlas connection string

### 2. Start Frontend (New Terminal)

```powershell
# Open a NEW terminal window
cd netflix-clone
npm run dev
```

**Expected Output:**
```
VITE v5.x.x ready in xxx ms
➜  Local:   http://localhost:3001/
```

### 3. Test the Application

1. Open browser: `http://localhost:3001`
2. You should be redirected to login page
3. Click "Sign up now"
4. Create an account:
   - Email: `test@example.com`
   - Password: `test123` (min 6 characters)
5. Click "Sign Up"
6. You should be logged in and redirected to profiles

---

## 🐛 Troubleshooting

### Backend Crashes Immediately

**Problem**: `app crashed - waiting for file changes before starting...`

**Solution**: MongoDB is not running or connection failed

**Fix**:
1. Make sure MongoDB service is running (Option 1)
2. OR verify your Atlas connection string is correct (Option 2)
3. Check the error message in the terminal for details
4. Verify `.env` file exists in `backend/` directory

### Cannot Connect to MongoDB

**Error**: `MongoServerError: Authentication failed`

**Fix**:
- Check your MongoDB Atlas username and password
- Ensure you replaced `<password>` with actual password
- Verify IP address is whitelisted (0.0.0.0/0 for development)

### Frontend Shows "Network Error"

**Problem**: Frontend can't reach backend

**Fix**:
1. Ensure backend is running on port 5000
2. Check frontend `.env` file has `VITE_API_URL=http://localhost:5000`
3. Restart frontend dev server after changing .env

### Port Already in Use

**Error**: `Port 5000 is already in use`

**Fix**:
```powershell
# Find process using port 5000
Get-Process -Id (Get-NetTCPConnection -LocalPort 5000).OwningProcess

# Kill it or change PORT in backend/.env
```

---

## ✅ Verify Everything is Working

### Test Backend API Directly

**Health Check:**
```powershell
curl http://localhost:5000/health
```

**Expected Response:**
```json
{
  "status": "ok",
  "message": "Netflix Clone API is running",
  "timestamp": "2025-12-04T..."
}
```

**Test Registration:**
```powershell
curl -X POST http://localhost:5000/api/auth/register `
  -H "Content-Type: application/json" `
  -d '{\"email\":\"test@example.com\",\"password\":\"test123\"}'
```

**Expected Response:**
```json
{
  "message": "Account created successfully",
  "user": {
    "id": "...",
    "email": "test@example.com",
    "createdAt": "..."
  },
  "token": "eyJhbGci..."
}
```

---

## 📝 Environment Files

### backend/.env
```env
NODE_ENV=development
PORT=5000

# Local MongoDB:
MONGODB_URI=mongodb://localhost:27017/netflix-clone

# OR MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/netflix-clone?retryWrites=true&w=majority

JWT_SECRET=change-this-to-a-secure-random-string-min-32-characters
JWT_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:3001
```

### netflix-clone/.env
```env
VITE_API_URL=http://localhost:5000
```

---

## 🎯 Next Steps

Once both servers are running:

1. **Test Sign Up**
   - Create a new account
   - Should redirect to profiles

2. **Test Duplicate Email**
   - Try signing up with the same email
   - Should show error: "Account already exists with this email"

3. **Test Login**
   - Log out
   - Log in with the same credentials
   - Should work successfully

4. **Test Session Persistence**
   - Refresh the page
   - Should remain logged in

5. **Test Protected Routes**
   - Log out
   - Try to access `http://localhost:3001/browse`
   - Should redirect to login

---

## 📊 MongoDB Management

### View Your Data

**Using MongoDB Compass (GUI):**
1. Download: https://www.mongodb.com/try/download/compass
2. Connect to `mongodb://localhost:27017` (local)
3. OR paste your Atlas connection string (cloud)
4. Browse `netflix-clone` database → `users` collection

**Using mongosh (CLI):**
```bash
mongosh
use netflix-clone
db.users.find().pretty()
```

---

## 🔒 Security Notes

- All passwords are hashed with bcrypt (10 salt rounds)
- JWT tokens expire after 7 days
- API has rate limiting (100 requests per 15 min)
- CORS restricted to frontend origin
- Input validation on all endpoints

---

## 📞 Need Help?

If you're still having issues:

1. Check both terminal windows for error messages
2. Verify MongoDB is actually running
3. Clear browser localStorage and cookies
4. Try a different email address
5. Check the main README.md for more details

**Common Issues:**
- ❌ "MongoDB not running" → Install/start MongoDB
- ❌ "Port in use" → Change port or kill existing process
- ❌ "Network error" → Check backend is running
- ❌ "Cannot find module" → Run `npm install` again
