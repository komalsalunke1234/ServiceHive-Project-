import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import User from '../models/User';

export async function register(req: Request, res: Response) {
  const { email, password, name } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'Email and password required' });

  const existing = await User.findOne({ email });
  if (existing) return res.status(409).json({ message: 'Email already in use' });

  const hash = await bcrypt.hash(password, 10);
  const displayName = name || email.split('@')[0];
  const user = new User({ email, password: hash, name: displayName });
  await user.save();
  return res.status(201).json({ id: user._id, email: user.email, name: user.name, role: user.role });
}

export async function login(req: Request, res: Response) {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'Email and password required' });

  const user = await User.findOne({ email });
  if (!user) return res.status(401).json({ message: 'Invalid credentials' });

  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.status(401).json({ message: 'Invalid credentials' });

  const secret: string = process.env.JWT_SECRET || 'secret';
  // Using 'any' for SignOptions is justified here because @types/jsonwebtoken
  // has conflicting StringValue definitions that cause type errors despite valid usage
  const signOptions: any = { expiresIn: process.env.JWT_EXPIRES_IN || '1d' };
  const token = jwt.sign({ userId: user._id }, secret, signOptions);
  return res.json({
    token,
    user: {
      id: user._id,
      email: user.email,
      name: user.name,
      role: user.role,
      avatar: user.avatar
    }
  });
}

export async function logout(req: Request, res: Response) {
  return res.json({ message: 'Logged out' });
}

export async function me(req: Request, res: Response) {
  const user = (req as any).user;
  if (!user) return res.status(401).json({ message: 'Not authenticated' });
  // return safe user info
  return res.json({ id: user._id, email: user.email, name: user.name, role: user.role, avatar: user.avatar, title: user.title });
}
