import mongoose, { Schema, Document, Types } from 'mongoose';

import {
  CURRENCY_CODES,
  DEFAULT_CURRENCY,
  type Currency,
} from '@payflow/schemas';

export interface IUser extends Document {
  _id: Types.ObjectId;
  username: string;
  password: string;
  currency: Currency;
}

const userSchema: Schema = new Schema<IUser>(
  {
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    // Users from before spec 012 have none stored and read as the default.
    currency: {
      type: String,
      enum: CURRENCY_CODES,
      default: DEFAULT_CURRENCY,
    },
  },
  { timestamps: true }
);

export const User = mongoose.model<IUser>('User', userSchema);
