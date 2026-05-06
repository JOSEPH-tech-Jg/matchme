import { Router } from 'express';
import { prisma } from '../server';
import jwt from 'jsonwebtoken';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-jwt-key-2026';

// Middleware to verify JWT
const verifyToken = (req: any, res: any, next: any) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token provided' });
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    req.userId = decoded.id;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// Privacy Check: Only viewable if connected, requested, or recommended
const canView = async (viewerId: number, targetId: number) => {
  if (viewerId === targetId) return true;
  
  const connected = await prisma.connection.findFirst({
    where: { OR: [{ user1Id: viewerId, user2Id: targetId }, { user1Id: targetId, user2Id: viewerId }] }
  });
  if (connected) return true;

  const requested = await prisma.connectionRequest.findFirst({
    where: { OR: [{ senderId: viewerId, receiverId: targetId }, { senderId: targetId, receiverId: viewerId }] }
  });
  return !!requested;
};

// GET /users/:id (Requirement: Name and Photo only)
router.get('/users/:id', verifyToken, async (req: any, res: any) => {
  const targetId = Number(req.params.id);
  if (!(await canView(req.userId, targetId))) return res.status(404).json({ error: 'Not Found' });

  const user = await prisma.user.findUnique({
    where: { id: targetId },
    select: { id: true, name: true, profilePicture: true }
  });
  res.json({ ...user, profilePicture: user?.profilePicture || "👤" });
});

// GET /users/:id/profile (Requirement: About me info)
router.get('/users/:id/profile', verifyToken, async (req: any, res: any) => {
  const targetId = Number(req.params.id);
  if (!(await canView(req.userId, targetId))) return res.status(404).json({ error: 'Not Found' });

  const user = await prisma.user.findUnique({
    where: { id: targetId },
    select: { id: true, bio: true }
  });
  res.json(user);
});

// GET /users/:id/bio (Requirement: Bio data for matching)
router.get('/users/:id/bio', verifyToken, async (req: any, res: any) => {
  const targetId = Number(req.params.id);
  if (!(await canView(req.userId, targetId))) return res.status(404).json({ error: 'Not Found' });

  const user = await prisma.user.findUnique({
    where: { id: targetId },
    select: { id: true, interests: true, musicGenre: true, favoriteFood: true, lookingFor: true, age: true }
  });
  res.json(user);
});

// /me shortcuts
router.get('/me', verifyToken, (req: any, res: any) => res.redirect(`/api/users/${req.userId}`));
router.get('/me/profile', verifyToken, (req: any, res: any) => res.redirect(`/api/users/${req.userId}/profile`));
router.get('/me/bio', verifyToken, (req: any, res: any) => res.redirect(`/api/users/${req.userId}/bio`));

export default router;
