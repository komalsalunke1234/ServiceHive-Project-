export type Role = 'admin' | 'sales';

export interface IUser {
  id: string;
  email: string;
  name?: string;
  role?: Role;
  avatar?: string;
  title?: string;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Employee extends IUser {
  title?: string;
  avatar?: string;
  isActive?: boolean;
}

export type LeadStatus = 'New' | 'Contacted' | 'Interested' | 'Negotiation' | 'Converted' | 'Lost';
export type LeadSource = 'Website' | 'Instagram' | 'Referral' | 'Cold Call' | 'LinkedIn' | 'Email' | 'Other';
export type LeadPriority = 'Low' | 'Medium' | 'High';
export type NoteType = 'note' | 'call' | 'meeting' | 'email';
export type FollowUpStatus = 'scheduled' | 'completed' | 'overdue';

export interface LeadNote {
  _id: string;
  message: string;
  type: NoteType;
  createdAt?: string;
  createdBy?: IUser;
}

export interface FollowUp {
  _id: string;
  scheduledFor: string;
  status: FollowUpStatus;
  reminder?: string;
  createdAt?: string;
  createdBy?: IUser;
}

export interface ILead {
  _id?: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  status: LeadStatus;
  priority: LeadPriority;
  source: LeadSource;
  notes?: string;
  followUpDate?: string;
  assignedTo?: IUser | string | null;
  createdBy?: IUser | string | null;
  createdAt?: string;
  updatedAt?: string;
  notesTimeline?: LeadNote[];
  followUps?: FollowUp[];
}

export interface DashboardStats {
  total: number;
  converted: number;
  lost: number;
  active: number;
  pendingFollowUps: number;
  overdueFollowUps: number;
  statuses: Record<string, number>;
  sources: Record<string, number>;
  followUps?: Record<string, number>;
}

export interface ChartPoint {
  name: string;
  value: number;
}

export interface DashboardCharts {
  byStatus: ChartPoint[];
  bySource: ChartPoint[];
  monthlyConversions: ChartPoint[];
  funnel: ChartPoint[];
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
