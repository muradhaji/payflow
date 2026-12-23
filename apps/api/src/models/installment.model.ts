import mongoose, { Schema, Document } from 'mongoose';

export interface IMonthlyPayment {
  _id?: mongoose.Types.ObjectId;
  // A calendar date (spec 006): YYYY-MM-DD.
  date: string;
  amount: number;
  paid: boolean;
  paidDate: Date | null;
}

export interface IInstallment extends Document {
  user: mongoose.Types.ObjectId;
  title: string;
  amount: number;
  monthCount: number;
  // A calendar date (spec 006): YYYY-MM-DD.
  startDate: string;
  monthlyPayments: IMonthlyPayment[];
  labels: mongoose.Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
  // Version, increased by every save (optimisticConcurrency).
  __v: number;
}

const monthlyPaymentSchema = new Schema<IMonthlyPayment>({
  date: { type: String, required: true },
  amount: { type: Number, required: true },
  paid: { type: Boolean, default: false },
  paidDate: { type: Date, default: null },
});

const installmentSchema = new Schema<IInstallment>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    amount: { type: Number, required: true },
    monthCount: { type: Number, required: true },
    startDate: { type: String, required: true },
    monthlyPayments: [monthlyPaymentSchema],
    // Installments from before spec 021 have none stored and read as [].
    labels: [{ type: Schema.Types.ObjectId, ref: 'Label' }],
  },
  // Every save checks and increases __v, so two saves of the same loaded
  // installment cannot overwrite each other (spec 005).
  { timestamps: true, optimisticConcurrency: true }
);

export const Installment = mongoose.model<IInstallment>(
  'Installment',
  installmentSchema
);
