import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import User from '../models/User';

function sanitizeUser(user: { _id?: unknown; email: string; name?: string; role?: string; avatar?: string; title?: string; isActive?: boolean; createdAt?: Date; updatedAt?: Date }) {
  return {
    id: String(user._id),
    email: user.email,
    name: user.name,
    role: user.role,
    avatar: user.avatar,
    title: user.title,
    isActive: user.isActive,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt
  };
}

export async function listUsers(req: Request, res: Response) {
  const users = await User.find({}).sort({ createdAt: -1 }).select('-password');
  return res.json(users.map((user) => sanitizeUser(user.toObject())));
}

export async function getUser(req: Request, res: Response) {
  const user = await User.findById(req.params.id).select('-password');
  if (!user) return res.status(404).json({ message: 'Not found' });
  return res.json(sanitizeUser(user.toObject()));
}

export async function createUser(req: Request, res: Response) {
  const { name, email, password, role, avatar, title } = req.body;
  if (!name || !email || !password) return res.status(400).json({ message: 'Name, email and password are required' });
  const existing = await User.findOne({ email });
  if (existing) return res.status(409).json({ message: 'Email already in use' });

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, password: hashedPassword, role, avatar, title });
  return res.status(201).json(sanitizeUser(user.toObject()));
}

export async function updateUser(req: Request, res: Response) {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'Not found' });

  const { name, email, password, role, avatar, title, isActive } = req.body;
  if (name !== undefined) user.name = name;
  if (email !== undefined) user.email = email;
  if (role !== undefined) user.role = role;
  if (avatar !== undefined) user.avatar = avatar;
  if (title !== undefined) user.title = title;
  if (isActive !== undefined) user.isActive = isActive;
  if (password) user.password = await bcrypt.hash(password, 10);

  await user.save();
  return res.json(sanitizeUser(user.toObject()));
}

export async function deleteUser(req: Request, res: Response) {
  await User.findByIdAndDelete(req.params.id);
  return res.status(204).send();
}