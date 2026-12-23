import type { z } from 'zod';

import type { Currency, updateUserSchema } from './currency.js';
import type { deleteAccountSchema, loginSchema, signupSchema } from './auth.js';
import type { installmentSchema, monthlyPaymentSchema } from './installment.js';
import type { labelSchema } from './label.js';
import type { setPaymentsPaidSchema } from './payments.js';
import type { ERROR_MESSAGES, SUCCESS_MESSAGES } from './messages.js';

// Request bodies, inferred from the schemas, so they never drift apart.

export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type DeleteAccountInput = z.infer<typeof deleteAccountSchema>;
export type MonthlyPaymentInput = z.infer<typeof monthlyPaymentSchema>;
export type InstallmentInput = z.infer<typeof installmentSchema>;
export type LabelInput = z.infer<typeof labelSchema>;
export type SetPaymentsPaidInput = z.infer<typeof setPaymentsPaidSchema>;

// Codes, as unions of their exact text (e.g. 'TITLE_REQUIRED').

type ValuesOf<T> = T extends string
  ? T
  : { [K in keyof T]: ValuesOf<T[K]> }[keyof T];

export type ErrorCode = ValuesOf<typeof ERROR_MESSAGES>;
export type SuccessCode = ValuesOf<typeof SUCCESS_MESSAGES>;

// Response bodies, as JSON: ids and dates are strings.

// POST /api/auth/signup and /api/auth/login, GET and PATCH /api/auth/me. The login itself is the
// httpOnly payflow_session cookie, never in the body (spec 009).
export interface AuthResponse {
  _id: string;
  username: string;
  currency: Currency;
}

// Every error, and the answer of the delete routes.
export interface MessageResponse {
  message: string;
  // Position of the item with the issue, e.g. the second monthly payment.
  index?: number;
}

export interface MonthlyPayment {
  _id: string;
  date: string;
  amount: number;
  paid: boolean;
  paidDate: string | null;
}

// GET, POST and PUT /api/labels.
export interface Label {
  _id: string;
  name: string;
  color: string;
}

// GET, POST and PUT /api/installments, and the items of the list and toggle answers.
export interface Installment {
  _id: string;
  user: string;
  title: string;
  amount: number;
  monthCount: number;
  startDate: string;
  monthlyPayments: MonthlyPayment[];
  // Ids of labels. One that is not in the account's labels is ignored.
  labels: string[];
  createdAt: string;
  updatedAt: string;
  // Version: increased by every save. Sent back as `version` on update, so
  // the API can answer 409 INSTALLMENT_CHANGED if it changed meanwhile.
  __v: number;
}
