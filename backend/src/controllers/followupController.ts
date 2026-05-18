import { Request, Response } from 'express';
import FollowUp from '../models/FollowUp';

function getCurrentUser(req: Request) {
  return (req as any).user as { _id?: string; role?: string } | undefined;
}

function buildFollowUpFilter(req: Request) {
  const user = getCurrentUser(req);
  if (user?.role === 'admin' || !user?._id) {
    return {};
  }
  return {
    $or: [
      { createdBy: user._id }
    ]
  };
}

export async function todaysFollowUps(req: Request, res: Response) {
  const filter = buildFollowUpFilter(req);
  const today = new Date();
  const start = new Date(today);
  start.setHours(0, 0, 0, 0);
  const end = new Date(today);
  end.setHours(23, 59, 59, 999);

  const followUps = await FollowUp.find({
    ...filter,
    scheduledFor: { $gte: start, $lte: end }
  })
    .populate('leadId')
    .populate('createdBy', 'name email role avatar title')
    .sort({ scheduledFor: 1 });

  return res.json(followUps);
}

export async function upcomingFollowUps(req: Request, res: Response) {
  const filter = buildFollowUpFilter(req);
  const now = new Date();
  const inSevenDays = new Date(now);
  inSevenDays.setDate(inSevenDays.getDate() + 7);

  const followUps = await FollowUp.find({
    ...filter,
    scheduledFor: { $gt: now, $lte: inSevenDays }
  })
    .populate('leadId')
    .populate('createdBy', 'name email role avatar title')
    .sort({ scheduledFor: 1 });

  return res.json(followUps);
}