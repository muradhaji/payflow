import type {
  Installment,
  InstallmentInput,
  MonthlyPaymentInput,
} from '@payflow/schemas';

// API types (Installment, MonthlyPayment, …) come from @payflow/schemas.
// This file keeps the web app's own types.

// Toggle request item; paymentAmount is used only by the web app. The API
// body gets its shared schema in spec 005.
export interface IPaymentUpdate {
  installmentId: string;
  paymentId: string;
  paymentAmount: number;
}

export interface IDefaultAsyncState {
  loading: boolean;
  error: string | null;
}

export interface IInstallmentSliceState {
  installments: Installment[];
  selectedInstallment: Installment | null;

  fetchInstallments: IDefaultAsyncState;
  addInstallment: IDefaultAsyncState;
  getInstallmentById: IDefaultAsyncState;
  updateInstallment: IDefaultAsyncState;
  deleteInstallment: IDefaultAsyncState;
  completePayments: IDefaultAsyncState;
  cancelPayments: IDefaultAsyncState;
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
