import { Request, Response } from 'express';
import { Types } from 'mongoose';
import Lead from '../models/Lead';
import Note from '../models/Note';
import FollowUp from '../models/FollowUp';

type CurrentUser = { _id?: string; role?: 'admin' | 'sales' } | undefined;

function getCurrentUser(req: Request): CurrentUser {
  return (req as any).user as CurrentUser;
}

function buildLeadFilter(req: Request) {
  const filter: any = {};
  const currentUser = getCurrentUser(req);
  const search = String(req.query.search || '').trim();
  const status = req.query.status as string | undefined;
  const priority = req.query.priority as string | undefined;
  const source = req.query.source as string | undefined;
  const assignedTo = req.query.assignedTo as string | undefined;
  const from = req.query.from as string | undefined;
  const to = req.query.to as string | undefined;

  if (currentUser?.role !== 'admin' && currentUser?._id) {
    filter.$or = [
      { assignedTo: new Types.ObjectId(currentUser._id) },
      { createdBy: new Types.ObjectId(currentUser._id) }
    ];
  }

  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (source) filter.source = source;
  if (assignedTo) filter.assignedTo = assignedTo;
  if (from || to) {
    filter.createdAt = {};
    if (from) filter.createdAt.$gte = new Date(from);
    if (to) filter.createdAt.$lte = new Date(to);
  }
  if (search) {
    const searchConditions = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { company: { $regex: search, $options: 'i' } }
    ];
    filter.$or = Array.isArray(filter.$or) ? [...filter.$or, ...searchConditions] : searchConditions;
  }

  return filter;
}

async function loadLead(id: string) {
  return Lead.findById(id)
    .populate('assignedTo', 'name email role avatar title')
    .populate('createdBy', 'name email role avatar title');
}

function canAccessLead(currentUser: CurrentUser, lead: { createdBy?: unknown; assignedTo?: unknown } | null) {
  if (!currentUser || !lead) return false;
  if (currentUser.role === 'admin') return true;
  const userId = String(currentUser._id || '');
  const createdBy = lead.createdBy ? String((lead.createdBy as { _id?: string })._id || lead.createdBy) : '';
  const assignedTo = lead.assignedTo ? String((lead.assignedTo as { _id?: string })._id || lead.assignedTo) : '';
  return userId === createdBy || userId === assignedTo;
}

function canManageLead(currentUser: CurrentUser, lead: { createdBy?: unknown; assignedTo?: unknown } | null) {
  return canAccessLead(currentUser, lead);
}

export async function createLead(req: Request, res: Response) {
  const { name, email, phone, company, status, priority, source, followUpDate, notes, assignedTo } = req.body;
  if (!name || !email || !source) return res.status(400).json({ message: 'name, email and source required' });

  const currentUser = getCurrentUser(req);
  const lead = await Lead.create({
    name,
    email,
    phone,
    company,
    status,
    priority,
    source,
    followUpDate,
    notes,
    assignedTo,
    createdBy: currentUser?._id
  });

  return res.status(201).json(await loadLead(String(lead._id)));
}

export async function listLeads(req: Request, res: Response) {
  const page = Math.max(parseInt((req.query.page as string) || '1', 10), 1);
  const limit = Math.max(parseInt((req.query.limit as string) || '10', 10), 1);
  const sortBy = (req.query.sortBy as string) || 'createdAt';
  const sortDir = (req.query.sortDir as string) === 'asc' ? 1 : -1;
  const filter = buildLeadFilter(req);

  const total = await Lead.countDocuments(filter);
  const totalPages = Math.max(Math.ceil(total / limit), 1);
  const sortObj: Record<string, 1 | -1> = { [sortBy]: sortDir };

  const leads = await Lead.find(filter)
    .populate('assignedTo', 'name email role avatar title')
    .populate('createdBy', 'name email role avatar title')
    .sort(sortObj)
    .skip((page - 1) * limit)
    .limit(limit);

  return res.json({ data: leads, meta: { total, page, limit, totalPages } });
}

export async function getLead(req: Request, res: Response) {
  const lead = await loadLead(req.params.id);
  if (!lead) return res.status(404).json({ message: 'Not found' });
  if (!canAccessLead(getCurrentUser(req), lead)) return res.status(403).json({ message: 'Insufficient permissions' });

  const notes = await Note.find({ leadId: req.params.id })
    .populate('createdBy', 'name email role avatar title')
    .sort({ createdAt: -1 });

  const followUps = await FollowUp.find({ leadId: req.params.id })
    .populate('createdBy', 'name email role avatar title')
    .sort({ scheduledFor: -1 });

  return res.json({ ...lead.toObject(), notes, followUps });
}

export async function updateLead(req: Request, res: Response) {
  const lead = await Lead.findById(req.params.id);
  if (!lead) return res.status(404).json({ message: 'Not found' });
  if (!canManageLead(getCurrentUser(req), lead)) return res.status(403).json({ message: 'Insufficient permissions' });

  lead.set(req.body);
  await lead.save();

  return res.json(await loadLead(req.params.id));
}

export async function assignLead(req: Request, res: Response) {
  const currentUser = getCurrentUser(req);
  if (currentUser?.role !== 'admin') return res.status(403).json({ message: 'Insufficient permissions' });

  const lead = await Lead.findById(req.params.id);
  if (!lead) return res.status(404).json({ message: 'Not found' });

  lead.assignedTo = req.body.assignedTo;
  await lead.save();

  return res.json(await loadLead(req.params.id));
}

export async function deleteLead(req: Request, res: Response) {
  const currentUser = getCurrentUser(req);
  if (currentUser?.role !== 'admin') return res.status(403).json({ message: 'Insufficient permissions' });

  await Lead.findByIdAndDelete(req.params.id);
  await Note.deleteMany({ leadId: req.params.id });
  await FollowUp.deleteMany({ leadId: req.params.id });

  return res.status(204).send();
}

export async function addLeadNote(req: Request, res: Response) {
  const lead = await Lead.findById(req.params.id);
  if (!lead) return res.status(404).json({ message: 'Not found' });
  if (!canManageLead(getCurrentUser(req), lead)) return res.status(403).json({ message: 'Insufficient permissions' });

  const note = await Note.create({
    leadId: req.params.id,
    message: req.body.message,
    type: req.body.type || 'note',
    createdBy: getCurrentUser(req)?._id
  });

  return res.status(201).json(await note.populate('createdBy', 'name email role avatar title'));
}

export async function listLeadNotes(req: Request, res: Response) {
  const lead = await Lead.findById(req.params.id);
  if (!lead) return res.status(404).json({ message: 'Not found' });
  if (!canAccessLead(getCurrentUser(req), lead)) return res.status(403).json({ message: 'Insufficient permissions' });

  const notes = await Note.find({ leadId: req.params.id })
    .populate('createdBy', 'name email role avatar title')
    .sort({ createdAt: -1 });

  return res.json(notes);
}

export async function scheduleFollowUp(req: Request, res: Response) {
  const lead = await Lead.findById(req.params.id);
  if (!lead) return res.status(404).json({ message: 'Not found' });
  if (!canManageLead(getCurrentUser(req), lead)) return res.status(403).json({ message: 'Insufficient permissions' });

  const followUp = await FollowUp.create({
    leadId: req.params.id,
    scheduledFor: req.body.scheduledFor,
    reminder: req.body.reminder,
    createdBy: getCurrentUser(req)?._id
  });

  lead.followUpDate = req.body.scheduledFor;
  await lead.save();

  return res.status(201).json(await followUp.populate('createdBy', 'name email role avatar title'));
}

export async function exportLeadsCSV(req: Request, res: Response) {
  const filter = buildLeadFilter(req);
  const leads = await Lead.find(filter).sort({ createdAt: -1 });

  const header = ['Name', 'Email', 'Phone', 'Company', 'Status', 'Priority', 'Source', 'CreatedAt'];
  const rows = leads.map((lead) => [
    lead.name,
    lead.email,
    lead.phone || '',
    lead.company || '',
    lead.status,
    lead.priority,
    lead.source,
    lead.createdAt?.toISOString() || ''
  ]);
  const csv = [header.join(','), ...rows.map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(','))].join('\n');

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="leads.csv"');
  res.send(csv);
}

export async function stats(req: Request, res: Response) {
  const filter = buildLeadFilter(req);
  const [total, converted, lost, active, statusAgg, sourceAgg, followUpAgg] = await Promise.all([
    Lead.countDocuments(filter),
    Lead.countDocuments({ ...filter, status: 'Converted' }),
    Lead.countDocuments({ ...filter, status: 'Lost' }),
    Lead.countDocuments({ ...filter, status: { $nin: ['Converted', 'Lost'] } }),
    Lead.aggregate([{ $match: filter }, { $group: { _id: '$status', count: { $sum: 1 } } }]),
    Lead.aggregate([{ $match: filter }, { $group: { _id: '$source', count: { $sum: 1 } } }]),
    FollowUp.aggregate([{ $match: filter }, { $group: { _id: '$status', count: { $sum: 1 } } }])
  ]);

  return res.json({
    total,
    converted,
    lost,
    active,
    statuses: statusAgg.reduce((acc: Record<string, number>, entry: { _id: string; count: number }) => {
      acc[entry._id] = entry.count;
      return acc;
    }, {}),
    sources: sourceAgg.reduce((acc: Record<string, number>, entry: { _id: string; count: number }) => {
      acc[entry._id] = entry.count;
      return acc;
    }, {}),
    followUps: followUpAgg.reduce((acc: Record<string, number>, entry: { _id: string; count: number }) => {
      acc[entry._id] = entry.count;
      return acc;
    }, {})
  });
}

export async function charts(req: Request, res: Response) {
  const filter = buildLeadFilter(req);
  const [statusAgg, sourceAgg, monthlyAgg] = await Promise.all([
    Lead.aggregate([{ $match: filter }, { $group: { _id: '$status', value: { $sum: 1 } } }, { $sort: { value: -1 } }]),
    Lead.aggregate([{ $match: filter }, { $group: { _id: '$source', value: { $sum: 1 } } }, { $sort: { value: -1 } }]),
    Lead.aggregate([
      { $match: { ...filter, status: 'Converted' } },
      {
        $group: {
          _id: { year: { $year: '$updatedAt' }, month: { $month: '$updatedAt' } },
          value: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ])
  ]);

  const funnel = [
    { name: 'New', value: await Lead.countDocuments({ ...filter, status: 'New' }) },
    { name: 'Contacted', value: await Lead.countDocuments({ ...filter, status: 'Contacted' }) },
    { name: 'Interested', value: await Lead.countDocuments({ ...filter, status: 'Interested' }) },
    { name: 'Negotiation', value: await Lead.countDocuments({ ...filter, status: 'Negotiation' }) },
    { name: 'Converted', value: await Lead.countDocuments({ ...filter, status: 'Converted' }) }
  ];

  return res.json({
    byStatus: statusAgg.map((entry: { _id: string; value: number }) => ({ name: entry._id, value: entry.value })),
    bySource: sourceAgg.map((entry: { _id: string; value: number }) => ({ name: entry._id, value: entry.value })),
    monthlyConversions: monthlyAgg.map((entry: { _id: { year: number; month: number }; value: number }) => ({
      name: `${entry._id.year}-${String(entry._id.month).padStart(2, '0')}`,
      value: entry.value
    })),
    funnel
  });
}
