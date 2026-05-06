import { Router } from 'express';
import { prisma } from '../server';
import jwt from 'jsonwebtoken';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-jwt-key-2026';

// Middleware to verify JWT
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

/** 
 * PROXIMITY HELPER (Haversine Formula)
 * Requirement: Rudimentary location based sense-checking.
 */
const getDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const R = 6371; // km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
            Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

/**
 * GET /recommendations
 * Requirement: Returns maximum of 10 IDs only. Prioritized by score.
 */
router.get('/recommendations', verifyToken, async (req: any, res: any) => {
  const me = await prisma.user.findUnique({ where: { id: req.userId } });
  if (!me || !me.isProfileComplete) return res.status(400).json({ error: "Complete your profile first" });

  // Filter out dismissed, already connected, or pending requests
  const dismissed = await prisma.dismissedMatch.findMany({ where: { userId: req.userId }, select: { dismissedId: true } });
  const dismissedIds = dismissed.map(d => d.dismissedId);

  const connections = await prisma.connection.findMany({
    where: { OR: [{ user1Id: req.userId }, { user2Id: req.userId }] }
  });
  const connectedIds = connections.map(c => c.user1Id === req.userId ? c.user2Id : c.user1Id);

  const others = await prisma.user.findMany({
    where: {
      id: { notIn: [req.userId, ...dismissedIds, ...connectedIds] },
      isProfileComplete: true
    }
  });

  const scored = others.map(user => {
    let score = 0;

    // 1. Proximity Filter
    if (me.lat && me.lng && user.lat && user.lng) {
      const dist = getDistance(me.lat, me.lng, user.lat, user.lng);
      if (dist > (me.maxRadius || 100)) return null; 
    }

    // 2. Scoring Logic (5+ biographical data points)
    const myInterests = Array.isArray(me.interests) ? (me.interests as string[]) : [];
    const theirInterests = Array.isArray(user.interests) ? (user.interests as string[]) : [];
    const common = myInterests.filter(i => theirInterests.includes(i));
    
    score += common.length * 10; // Interests
    if (user.musicGenre === me.musicGenre) score += 20; // Music
    if (user.favoriteFood === me.favoriteFood) score += 20; // Food
    if (user.lookingFor === me.lookingFor) score += 30; // Goals
    if (Math.abs((user.age || 0) - (me.age || 0)) <= 5) score += 15; // Age Compatibility

    return { id: user.id, score };
  }).filter(u => u !== null && (u.score || 0) > 20) as { id: number, score: number }[];

  const top10 = scored
    .sort((a, b) => b.score - a.score)
    .slice(0, 10)
    .map(u => u.id);

  res.json(top10);
});

/**
 * POST /dismiss/:id
 * Requirement: Once dismissed, they should not be recommended again.
 */
router.post('/dismiss/:id', verifyToken, async (req: any, res: any) => {
  await prisma.dismissedMatch.create({
    data: { userId: req.userId, dismissedId: Number(req.params.id) }
  });
  res.json({ success: true });
});

/**
 * POST /connect
 * Requirement: Request to connect with a recommended user.
 */
router.post('/connect', verifyToken, async (req: any, res: any) => {
  const { targetId } = req.body;
  const request = await prisma.connectionRequest.create({
    data: { senderId: req.userId, receiverId: Number(targetId) }
  });
  res.json(request);
});

export default router;
