import express from 'express';
import cors from 'cors';
import { Server } from 'socket.io';
import { createServer } from 'http';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken'; // Added for verifyToken logic

// Import Routes
import matchRoutes from './routes/match';
import authRoutes from './routes/auth';
import userRoutes from './routes/users';
import chatRoutes from './routes/chat';

dotenv.config();

const app = express();
const httpServer = createServer(app);
export const prisma = new PrismaClient();

const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-jwt-key-2026';

// --- 1. MIDDLEWARE (Must come BEFORE routes) ---
app.use(cors({
  origin: 'http://localhost:5173', 
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// --- 2. AUTH MIDDLEWARE ---
const verifyToken = (req: any, res: any, next: any) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token provided' });
  
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    req.userId = decoded.id;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// --- 3. ROUTES ---
app.use('/api/auth', authRoutes);
app.use('/api', userRoutes); 
app.use('/api', matchRoutes);
app.use('/api', chatRoutes);

// Profile Update Route (Requirement: Mandatory before matching)
app.put('/api/users/me', verifyToken, async (req: any, res: any) => {
  try {
    const { isProfileComplete, ...updates } = req.body;
    
    // Ensure age is a number if sent
    if (updates.age) updates.age = Number(updates.age);

    const user = await prisma.user.update({ 
      where: { id: req.userId }, 
      data: { ...updates, isProfileComplete: true } 
    });
    res.json({ message: 'Profile updated successfully', user });
  } catch (error: any) {
    console.error("Update error:", error);
    res.status(400).json({ error: "Failed to update profile. Ensure all fields are valid." });
  }
});

// --- 4. REAL-TIME CHAT (SOCKET.IO) ---
const io = new Server(httpServer, { 
  cors: { origin: "http://localhost:5173", credentials: true } 
});

io.on('connection', (socket) => {
  socket.on('join', (userId) => socket.join(`user_${userId}`));

  socket.on('send_message', async (data) => {
    const { senderId, receiverId, text, chatId } = data;
    const message = await prisma.message.create({
      data: { content: text, senderId, chatId }
    });
    io.to(`user_${receiverId}`).emit('message', message);
    io.to(`user_${receiverId}`).emit('notification', { from: senderId });
  });

  socket.on('typing', (data) => {
    io.to(`user_${data.receiverId}`).emit('is_typing', { 
        userId: data.senderId, 
        isTyping: data.isTyping 
    });
  });
});

httpServer.listen(PORT, () => console.log(`🚀 MatchMe Server on http://localhost:${PORT}`));
