import type { InstallmentInput, MonthlyPaymentInput } from '@payflow/schemas';

// API types (Installment, MonthlyPayment, …) come from @payflow/schemas.
// This file keeps the web app's own types.

// A selected payment; paymentAmount is used only by the web app (the totals
// on the Mark as paid and Mark as unpaid buttons).
export interface IPaymentUpdate {
  installmentId: string;
  paymentId: string;
  paymentAmount: number;
}

// Add and edit form values: the request body, where the edit form's
// payments also carry `paid`. Only the fields the forms read are typed.
export type MonthlyPaymentFormValues = Pick<
  MonthlyPaymentInput,
  'date' | 'amount'
> & { paid?: boolean };

export type InstallmentFormValues = Omit<
  InstallmentInput,
  'monthlyPayments'
> & {
  monthlyPayments: MonthlyPaymentFormValues[];
};
