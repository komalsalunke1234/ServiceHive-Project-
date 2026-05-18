import { Schema, model, Types } from 'mongoose';

export type LeadStatus = 'New' | 'Contacted' | 'Interested' | 'Negotiation' | 'Converted' | 'Lost';
export type LeadSource = 'Website' | 'Instagram' | 'Referral' | 'Cold Call' | 'LinkedIn' | 'Email' | 'Other';
export type LeadPriority = 'Low' | 'Medium' | 'High';

export interface ILead {
  _id?: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  notes?: string;
  status: LeadStatus;
  priority: LeadPriority;
  source: LeadSource;
  assignedTo?: Types.ObjectId;
  createdBy?: Types.ObjectId;
  followUpDate?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

const LeadSchema = new Schema<ILead>({
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String },
  company: { type: String },
  notes: { type: String },
  status: { type: String, enum: ['New', 'Contacted', 'Interested', 'Negotiation', 'Converted', 'Lost'], default: 'New' },
  priority: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
  source: { type: String, enum: ['Website', 'Instagram', 'Referral', 'Cold Call', 'LinkedIn', 'Email', 'Other'], required: true },
  assignedTo: { type: Schema.Types.ObjectId, ref: 'User' },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
  followUpDate: { type: Date }
}, { timestamps: true });

export default model<ILead>('Lead', LeadSchema);
