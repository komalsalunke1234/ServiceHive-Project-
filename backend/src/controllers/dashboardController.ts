import { Request, Response } from 'express';
import Lead from '../models/Lead';
import FollowUp from '../models/FollowUp';

function getCurrentUser(req: Request) {
  return (req as any).user as { _id?: string; role?: string } | undefined;
}

function buildScopedFilter(req: Request) {
  const user = getCurrentUser(req);
  if (user?.role === 'admin' || !user?._id) {
    return {};
  }
  return {
    $or: [
      { assignedTo: user._id },
      { createdBy: user._id }
    ]
  };
}

export async function getStats(req: Request, res: Response) {
  const filter = buildScopedFilter(req);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [total, converted, lost, active, pendingFollowUps, overdueFollowUps, statusAgg, sourceAgg] = await Promise.all([
    Lead.countDocuments(filter),
    Lead.countDocuments({ ...filter, status: 'Converted' }),
    Lead.countDocuments({ ...filter, status: 'Lost' }),
    Lead.countDocuments({ ...filter, status: { $nin: ['Converted', 'Lost'] } }),
    FollowUp.countDocuments({ ...filter, status: 'scheduled', scheduledFor: { $gte: today } }),
    FollowUp.countDocuments({ ...filter, status: 'overdue' }),
    Lead.aggregate([{ $match: filter }, { $group: { _id: '$status', count: { $sum: 1 } } }]),
    Lead.aggregate([{ $match: filter }, { $group: { _id: '$source', count: { $sum: 1 } } }])
  ]);

  return res.json({
    total,
    converted,
    lost,
    active,
    pendingFollowUps,
    overdueFollowUps,
    statuses: statusAgg.reduce((acc: Record<string, number>, entry: { _id: string; count: number }) => {
      acc[entry._id] = entry.count;
      return acc;
    }, {}),
    sources: sourceAgg.reduce((acc: Record<string, number>, entry: { _id: string; count: number }) => {
      acc[entry._id] = entry.count;
      return acc;
    }, {})
  });
}

export async function getCharts(req: Request, res: Response) {
  const filter = buildScopedFilter(req);

  const byStatus = await Lead.aggregate([
    { $match: filter },
    { $group: { _id: '$status', value: { $sum: 1 } } },
    { $sort: { value: -1 } }
  ]);

  const bySource = await Lead.aggregate([
    { $match: filter },
    { $group: { _id: '$source', value: { $sum: 1 } } },
    { $sort: { value: -1 } }
  ]);

  const monthlyConversions = await Lead.aggregate([
    { $match: { ...filter, status: 'Converted' } },
    {
      $group: {
        _id: { year: { $year: '$updatedAt' }, month: { $month: '$updatedAt' } },
        value: { $sum: 1 }
      }
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } }
  ]);

  const funnel = [
    { name: 'New', value: await Lead.countDocuments({ ...filter, status: 'New' }) },
    { name: 'Contacted', value: await Lead.countDocuments({ ...filter, status: 'Contacted' }) },
    { name: 'Interested', value: await Lead.countDocuments({ ...filter, status: 'Interested' }) },
    { name: 'Negotiation', value: await Lead.countDocuments({ ...filter, status: 'Negotiation' }) },
    { name: 'Converted', value: await Lead.countDocuments({ ...filter, status: 'Converted' }) }
  ];

  return res.json({
    byStatus: byStatus.map((entry: { _id: string; value: number }) => ({ name: entry._id, value: entry.value })),
    bySource: bySource.map((entry: { _id: string; value: number }) => ({ name: entry._id, value: entry.value })),
    monthlyConversions: monthlyConversions.map((entry: { _id: { year: number; month: number }; value: number }) => ({
      name: `${entry._id.year}-${String(entry._id.month).padStart(2, '0')}`,
      value: entry.value
    })),
    funnel
  });
}