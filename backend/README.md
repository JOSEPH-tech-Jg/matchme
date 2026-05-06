# MatchMe Backend - Dating App API

A Node.js/Express-based backend for **MatchMe**, a location-based dating application with real-time chat capabilities using Socket.io.

## 📋 Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Environment Setup](#environment-setup)
- [Running the Application](#running-the-application)
- [Project Structure](#project-structure)
- [API Endpoints](#api-endpoints)
- [Database Setup](#database-setup)
- [Troubleshooting](#troubleshooting)

---

## 🎯 Overview

MatchMe is a location-based dating application that helps users find matches based on:

- **Location Distance**: Uses Haversine formula to calculate distances between users
- **Common Interests**: Matches users with shared hobbies and interests
- **Music Preference**: Recommends users with the same music taste
- **Food Preferences**: Finds users with similar favorite cuisines
- **Relationship Goals**: Connects people looking for the same type of relationship

**Key Features:**
- User authentication with JWT
- Profile management with geolocation
- Recommendation algorithm
- Connection requests system
- Dismissed matches tracking
- Real-time chat with Socket.io
- Message history

---

## 🛠 Tech Stack

 Technology | Purpose |

**Node.js** | JavaScript runtime |
**Express** | Web framework |
**TypeScript** | Type-safe JavaScript |
**PostgreSQL** | Production database |
**Prisma** | ORM (Object-Relational Mapping) |
**Socket.io** | Real-time communication |
**JWT** | Authentication tokens |
**bcryptjs** | Password hashing |
**Multer** | File uploads |
**CORS** | Cross-Origin Resource Sharing |
**ts-node-dev** | Development server with auto-reload |

---

## 📦 Prerequisites

Before you begin, ensure you have the following installed on your system:

1. **Node.js** (v18.0.0 or higher)
   - Download from: https://nodejs.org/
   - Verify installation: `node --version`

2. **npm** (comes with Node.js)
   - Verify installation: `npm --version`

3. **PostgreSQL** (v12 or higher)
   - Download from: https://www.postgresql.org/download/
   - Ensure PostgreSQL service is running

4. **Git** (optional, for version control)
   - Download from: https://git-scm.com/

---

## 🚀 Installation

### Step 1: Clone or Navigate to Backend Directory

```bash
cd c:\Users\[YourUsername]\OneDrive\Desktop\web\backend
```

### Step 2: Install Dependencies

```bash
npm install
```

This will install all required packages listed in `package.json`:
- express
- @prisma/client
- socket.io
- jsonwebtoken
- bcryptjs
- cors
- multer
- dotenv
- And development dependencies

### Step 3: Verify Installation

```bash
npm list
```

You should see all installed packages without errors.

---

## ⚙️ Environment Setup

### Step 1: Create `.env` File

In the `backend/` directory, create a `.env` file (or use the existing one) with the following variables:

```env
# Database Configuration
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/matchme?schema=public"

# JWT Configuration
JWT_SECRET="super-secret-jwt-key-2026"

# Server Configuration
PORT=5000

# Frontend URL (for CORS)
FRONTEND_URL="http://localhost:5173"
```

### Step 2: Update Environment Variables

Replace the following values with your actual configuration:

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://postgres:password@localhost:5432/matchme?schema=public` |
| `JWT_SECRET` | Secret key for JWT signing | Use a strong, random string |
| `PORT` | Server port | `5000` (default) |
| `FRONTEND_URL` | Frontend application URL | `http://localhost:5173` |

---

## 🗄️ Database Setup

### Step 1: Create PostgreSQL Database

Open PostgreSQL and create the database:

```sql
CREATE DATABASE matchme;
```

### Step 2: Generate Prisma Client

```bash
npx prisma generate
```

### Step 3: Run Database Migrations

```bash
npx prisma migrate dev --name init
```

This will:
- Create all tables based on `schema.prisma`
- Generate Prisma client files
- Create a migration file in `prisma/migrations/`

### Step 4: Seed Database (Optional)

```bash
npm run seed
```

This runs the seed script if you have one configured in `src/seed.ts`.

---

## ▶️ Running the Application

### Development Mode (Recommended)

With auto-reload on file changes:

```bash
npm run dev
```

Expected output:
```
[dotenv] injecting env from .env
Server is running on port 5000
```

### Production Mode

First, build TypeScript to JavaScript:

```bash
npx tsc
```

Then run:

```bash
node dist/src/server.js
```

### Verify Server is Running

Open your browser and visit:

```
http://localhost:5000/api/health
```

You should see:
```json
{
  "status": "ok",
  "message": "Backend is running"
}
```

---

## 📁 Project Structure

```
backend/
├── src/
│   ├── services/
│   │   └── recommendation.ts      # Recommendation algorithm
│   └── server.ts                   # Main server file
├── prisma/
│   ├── schema.prisma               # Database schema
│   └── migrations/                 # Database migration history
├── node_modules/                   # Installed dependencies
├── .env                            # Environment variables
├── package.json                    # Project metadata and scripts
├── package-lock.json              # Locked dependency versions
├── tsconfig.json                   # TypeScript configuration
└── README.md                       # This file
```

---

## 🔌 API Endpoints

### Authentication Routes

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securepassword",
  "name": "John Doe",
  "username": "johndoe"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "name": "John Doe",
    "username": "johndoe"
  }
}
```

#### Login User
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securepassword"
}
```

### User Routes

#### Get Current User Profile
```http
GET /api/users/me
Authorization: Bearer <token>
```

#### Update User Profile
```http
PUT /api/users/me
Authorization: Bearer <token>
Content-Type: application/json

{
  "age": 28,
  "gender": "male",
  "bio": "Adventure seeker",
  "interests": ["hiking", "coffee", "travel"],
  "musicGenre": "indie",
  "favoriteFood": "pizza",
  "lookingFor": "relationship",
  "lat": 40.7128,
  "lng": -74.0060,
  "maxRadius": 50,
  "profilePicture": "url_to_image"
}
```

### Recommendations Route

#### Get Recommended Matches
```http
GET /api/recommendations
Authorization: Bearer <token>
```

**Response:**
```json
[
  {
    "id": 5,
    "score": 85,
    "name": "Jane Smith",
    "age": 27,
    "profilePicture": "url",
    "interests": ["hiking", "yoga"],
    "musicGenre": "indie",
    "favoriteFood": "pizza",
    "lookingFor": "relationship"
  }
]
```

### Connection Request Routes

#### Send Connection Request
```http
POST /api/requests
Authorization: Bearer <token>
Content-Type: application/json

{
  "receiverId": 5
}
```

#### Get Received Requests
```http
GET /api/requests
Authorization: Bearer <token>
```

#### Accept Request
```http
POST /api/requests/:id/accept
Authorization: Bearer <token>
```

#### Reject Request
```http
POST /api/requests/:id/reject
Authorization: Bearer <token>
```

### Dismiss Matches

#### Dismiss a Match
```http
POST /api/dismiss/:userId
Authorization: Bearer <token>
```

### Chat Routes

#### Get User's Chats
```http
GET /api/chats
Authorization: Bearer <token>
```

#### Get Chat Messages
```http
GET /api/chats/:chatId/messages
Authorization: Bearer <token>
```

### WebSocket Events (Socket.io)

#### Join Chat Room
```javascript
socket.emit('join_chat', { chatId: 1 });
```

#### Send Message
```javascript
socket.emit('send_message', {
  chatId: 1,
  content: "Hello!",
  senderId: 1
});
```

#### Receive Message
```javascript
socket.on('receive_message', (message) => {
  console.log(message);
});
```

---

## 🗃️ Database Schema

### User Table
```sql
User {
  id: Int (Primary Key)
  email: String (Unique)
  password: String
  name: String
  username: String (Unique)
  age: Int
  gender: String
  bio: String
  interests: JSON Array
  musicGenre: String
  favoriteFood: String
  lookingFor: String
  lat: Float (Latitude)
  lng: Float (Longitude)
  maxRadius: Int
  profilePicture: String
  isProfileComplete: Boolean
}
```

### Connection Request Table
```sql
ConnectionRequest {
  id: Int (Primary Key)
  senderId: Int (Foreign Key)
  receiverId: Int (Foreign Key)
  status: String (PENDING, ACCEPTED, REJECTED)
}
```

### Chat & Message Tables
```sql
Chat {
  id: Int (Primary Key)
  user1Id: Int (Foreign Key)
  user2Id: Int (Foreign Key)
}

Message {
  id: Int (Primary Key)
  content: String
  chatId: Int (Foreign Key)
  senderId: Int (Foreign Key)
  createdAt: DateTime
}
```

---

## 🐛 Troubleshooting

### Issue: "Cannot find module '@prisma/client'"

**Solution:**
```bash
# Reinstall Prisma packages
npm uninstall @prisma/client prisma
npm install @prisma/client prisma

# Generate Prisma client
npx prisma generate
```

### Issue: "Cannot connect to database"

**Solution:**
1. Verify PostgreSQL is running
2. Check `DATABASE_URL` in `.env` is correct
3. Ensure the database exists:
   ```bash
   npx prisma db push
   ```

### Issue: "Port 5000 already in use"

**Solution:**
```bash
# Windows - Find and kill process on port 5000
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Or change PORT in .env to another port (e.g., 5001)
```

### Issue: "CORS blocked requests from frontend"

**Solution:**
1. Update `FRONTEND_URL` in `.env`:
   ```env
   FRONTEND_URL="http://localhost:5173"
   ```
2. Restart the server

### Issue: "JWT token invalid or expired"

**Solution:**
- Ensure `JWT_SECRET` is the same on backend and frontend
- Check token expiration time
- Send request with valid token format: `Authorization: Bearer <token>`

### Issue: "Node.js Version Incompatibility"

**Solution:**
If you experience Prisma-related issues with Node.js v25+:

```bash
# Check Node version
node --version

# Use an older LTS version if needed
# Download Node.js 20 LTS from https://nodejs.org/
```

---

## 📚 Additional Resources

- [Express Documentation](https://expressjs.com/)
- [Prisma Documentation](https://www.prisma.io/docs/)
- [Socket.io Documentation](https://socket.io/docs/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [JWT Documentation](https://jwt.io/)

---

## 🤝 Contributing

When making changes to the backend:

1. Create a new branch: `git checkout -b feature/your-feature`
2. Make your changes
3. Test thoroughly with `npm run dev`
4. Commit changes: `git commit -m "Add your feature"`
5. Push to branch: `git push origin feature/your-feature`

---

## 📝 Notes

- The current implementation includes a simplified version without full Prisma integration due to Node.js compatibility. To restore full Prisma functionality, ensure you're using Node.js v20 LTS or compatible versions.
- Always keep sensitive information (passwords, JWT secrets) in the `.env` file and never commit them to version control.
- Use HTTPS in production instead of HTTP.

---

## 🆘 Need Help?

If you encounter issues:

1. Check the Troubleshooting section above
2. Review terminal error messages carefully
3. Ensure all prerequisites are installed and running
4. Verify all environment variables are set correctly
5. Check that the database connection is working: `npx prisma db push`

---

**Last Updated:** March 18, 2026  
**Backend Version:** 1.0.0




 buckend updates with route file 
 npx prisma db push
this one makes sure your schema.prisma with your PostgreSQL server
then finally 
npx prisma db seed
npm install --save-dev @types/node
npm install @faker-js/faker --save-dev
