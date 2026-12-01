import mongoose, { Schema, Document } from 'mongoose';

// A calendar date (spec 006): a YYYY-MM-DD string. Installments saved before
// spec 006 still hold a Date at midnight UTC until the data is migrated
// (006/T7–T9); both read as the same YYYY-MM-DD.
export type CalendarDate = string | Date;

export const toCalendarDate = (value: CalendarDate): string =>
  value instanceof Date ? value.toISOString().slice(0, 10) : value;

export interface IMonthlyPayment {
  _id?: mongoose.Types.ObjectId;
  date: CalendarDate;
  amount: number;
  paid: boolean;
  paidDate: Date | null;
}

export interface IInstallment extends Document {
  user: mongoose.Types.ObjectId;
  title: string;
  amount: number;
  monthCount: number;
  startDate: CalendarDate;
  monthlyPayments: IMonthlyPayment[];
  createdAt: Date;
  updatedAt: Date;
  // Version, increased by every save (optimisticConcurrency).
  __v: number;
}

// Calendar dates are Mixed (not String) while old Date values exist: a String
// path would turn a stored Date into text like "Thu Jan 15 2026 ...".
const monthlyPaymentSchema = new Schema<IMonthlyPayment>(
  {
    date: { type: Schema.Types.Mixed, required: true },
    amount: { type: Number, required: true },
    paid: { type: Boolean, default: false },
    paidDate: { type: Date, default: null },
  },
  {
    toJSON: {
      transform: (_doc, ret) => {
        ret.date = toCalendarDate(ret.date);
        return ret;
      },
    },
  }
);

const installmentSchema = new Schema<IInstallment>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    amount: { type: Number, required: true },
    monthCount: { type: Number, required: true },
    startDate: { type: Schema.Types.Mixed, required: true },
    monthlyPayments: [monthlyPaymentSchema],
  },
  // Every save checks and increases __v, so two saves of the same loaded
  // installment cannot overwrite each other (spec 005).
  {
    timestamps: true,
    optimisticConcurrency: true,
    toJSON: {
      transform: (_doc, ret) => {
        ret.startDate = toCalendarDate(ret.startDate);
        return ret;
      },
    },
  }
);

export const Installment = mongoose.model<IInstallment>(
  'Installment',
  installmentSchema
);
