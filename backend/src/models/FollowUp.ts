import { Schema, model, Types } from 'mongoose';

export type FollowUpStatus = 'scheduled' | 'completed' | 'overdue';

export interface IFollowUp {
  _id?: string;
  leadId: Types.ObjectId;
  scheduledFor: Date;
  status: FollowUpStatus;
  reminder?: string;
  createdBy: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}

const FollowUpSchema = new Schema<IFollowUp>({
  leadId: { type: Schema.Types.ObjectId, ref: 'Lead', required: true, index: true },
  scheduledFor: { type: Date, required: true, index: true },
  status: { type: String, enum: ['scheduled', 'completed', 'overdue'], default: 'scheduled' },
  reminder: { type: String },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

export default model<IFollowUp>('FollowUp', FollowUpSchema);