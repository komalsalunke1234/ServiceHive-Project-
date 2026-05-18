import { Request, Response, NextFunction } from 'express';

export function requireRole(required: 'admin' | 'sales') {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = (req as any).user;
    if (!user) return res.status(401).json({ message: 'Not authenticated' });
    if (user.role === required || user.role === 'admin') return next();
    return res.status(403).json({ message: 'Insufficient permissions' });
  };
}
