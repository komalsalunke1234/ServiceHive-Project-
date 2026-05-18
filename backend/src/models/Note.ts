import { Schema, model, Types } from 'mongoose';

export type NoteType = 'note' | 'call' | 'meeting' | 'email';

export interface INote {
  _id?: string;
  leadId: Types.ObjectId;
  message: string;
  createdBy: Types.ObjectId;
  type: NoteType;
  createdAt?: Date;
  updatedAt?: Date;
}

const NoteSchema = new Schema<INote>({
  leadId: { type: Schema.Types.ObjectId, ref: 'Lead', required: true, index: true },
  message: { type: String, required: true },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['note', 'call', 'meeting', 'email'], default: 'note' }
}, { timestamps: true });

export default model<INote>('Note', NoteSchema);