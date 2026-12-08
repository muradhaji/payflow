import mongoose, { Schema, Types } from 'mongoose';

// One refresh token (spec 010). A family is one login on one device: each
// refresh adds the next token to it, and reuse or logout deletes it whole.
// Only a SHA-256 hash of the token is stored.
export interface IRefreshToken {
  user: Types.ObjectId;
  family: string;
  tokenHash: string;
  remember: boolean;
  // When the login itself ends, whatever the refreshes (null: remembered).
  loginExpiresAt: Date | null;
  expiresAt: Date;
  usedAt: Date | null;
}

const refreshTokenSchema = new Schema<IRefreshToken>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    family: { type: String, required: true, index: true },
    tokenHash: { type: String, required: true, unique: true },
    remember: { type: Boolean, required: true },
    loginExpiresAt: { type: Date, default: null },
    expiresAt: { type: Date, required: true },
    usedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

refreshTokenSchema.index({ user: 1 });
// MongoDB removes a token by itself once expiresAt has passed.
refreshTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const RefreshToken = mongoose.model<IRefreshToken>(
  'RefreshToken',
  refreshTokenSchema
);
