import { Schema, model } from 'mongoose';

export interface IUser {
  _id?: string;
  email: string;
  password: string;
  name?: string;
  role?: 'admin' | 'sales';
  avatar?: string;
  title?: string;
  isActive?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

const UserSchema = new Schema<IUser>({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  name: { type: String, required: true },
  role: { type: String, enum: ['admin', 'sales'], default: 'sales' },
  avatar: { type: String },
  title: { type: String },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

export default model<IUser>('User', UserSchema);
