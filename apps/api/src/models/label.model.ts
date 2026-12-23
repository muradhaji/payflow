import mongoose, { Schema, Document, Types } from 'mongoose';

export interface ILabel extends Document {
  _id: Types.ObjectId;
  user: Types.ObjectId;
  name: string;
  // The name for comparing (labelNameKey), never sent to the client.
  nameKey: string;
  // A color code, e.g. #3A9A55.
  color: string;
}

const labelSchema = new Schema<ILabel>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true },
    nameKey: { type: String, required: true },
    color: { type: String, required: true },
  },
  { timestamps: true }
);

// No two labels of an account with the same name. Only the database can
// refuse two equal names that arrive at the same moment.
labelSchema.index({ user: 1, nameKey: 1 }, { unique: true });

export const Label = mongoose.model<ILabel>('Label', labelSchema);
