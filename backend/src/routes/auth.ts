import { Router } from 'express';
import bcryptjs from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../server';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-jwt-key-2026';

router.post('/register', async (req: any, res: any) => {
  const { email, password, name, username } = req.body;
  const salt = await bcryptjs.genSalt(10); // Requirement: Bcrypt with a salt
  const hashedPassword = await bcryptjs.hash(password, salt);
  
  try {
    const user = await prisma.user.create({
      data: { email, password: hashedPassword, name, username }
    });
    const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, userId: user.id });
  } catch (e) {
    res.status(400).json({ error: "User already exists" });
  }
});

router.post('/login', async (req: any, res: any) => {
  const { email, password } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await bcryptjs.compare(password, user.password))) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, userId: user.id });
});

export default router;
