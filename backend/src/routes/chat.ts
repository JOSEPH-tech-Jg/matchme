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

/**
 * GET /connections
 * Requirement: Returns list of connected profile IDs only.
 */
router.get('/connections', verifyToken, async (req: any, res: any) => {
  const connections = await prisma.connection.findMany({
    where: { OR: [{ user1Id: req.userId }, { user2Id: req.userId }] },
    select: { user1Id: true, user2Id: true }
  });

  const ids = connections.map(c => c.user1Id === req.userId ? c.user2Id : c.user1Id);
  res.json(ids);
});

/**
 * DELETE /connections/:id
 * Requirement: Possible to disconnect if they are no longer interesting.
 */
router.delete('/connections/:id', verifyToken, async (req: any, res: any) => {
  const targetId = Number(req.params.id);
  await prisma.connection.deleteMany({
    where: {
      OR: [
        { user1Id: req.userId, user2Id: targetId },
        { user1Id: targetId, user2Id: req.userId }
      ]
    }
  });
  res.json({ success: true, message: 'Disconnected' });
});

/**
 * GET /chats
 * Requirement: List of all chats, most recent first, with unread notifications.
 */
router.get('/chats', verifyToken, async (req: any, res: any) => {
  const chats = await prisma.chat.findMany({
    where: { OR: [{ user1Id: req.userId }, { user2Id: req.userId }] },
    orderBy: { updatedAt: 'desc' }, // Requirement: Most recent first
    include: {
      messages: {
        orderBy: { createdAt: 'desc' },
        take: 1
      },
      user1: { select: { id: true, name: true, profilePicture: true } },
      user2: { select: { id: true, name: true, profilePicture: true } }
    }
  });

  // Calculate unread counts for each chat
  const chatList = await Promise.all(chats.map(async (chat) => {
    const unreadCount = await prisma.message.count({
      where: {
        chatId: chat.id,
        senderId: { not: req.userId },
        isRead: false
      }
    });

    const otherUser = chat.user1Id === req.userId ? chat.user2 : chat.user1;
    return {
      chatId: chat.id,
      otherUser,
      lastMessage: chat.messages[0],
      unreadCount // Requirement: Icon to notify unread messages
    };
  }));

  res.json(chatList);
});

/**
 * GET /chats/:chatId/messages
 * Requirement: Paginated chat history visible to both users.
 */
router.get('/chats/:chatId/messages', verifyToken, async (req: any, res: any) => {
  const { chatId } = req.params;
  const page = Number(req.query.page) || 1;
  const limit = 20;

  // Mark messages as read when opening the chat
  await prisma.message.updateMany({
    where: { chatId: Number(chatId), senderId: { not: req.userId }, isRead: false },
    data: { isRead: true }
  });

  const messages = await prisma.message.findMany({
    where: { chatId: Number(chatId) },
    orderBy: { createdAt: 'desc' },
    skip: (page - 1) * limit,
    take: limit
  });

  res.json(messages.reverse()); // Reverse to show chronological order in UI
});

export default router;
