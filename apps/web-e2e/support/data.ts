import { expect, type APIRequestContext } from '@playwright/test';

/** YYYY-MM of a month counted from the current one: -1 is last month. */
export const monthFromNow = (offset: number): string => {
  const now = new Date();
  const date = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
};

/** As the app writes it, e.g. "October". */
export const monthName = (offset: number): string =>
  new Date(`${monthFromNow(offset)}-05T12:00:00`).toLocaleString('en-US', {
    month: 'long',
  });

interface InstallmentData {
  title: string;
  /** Each month's amount. */
  amount: number;
  months: number;
  /** The first month, counted from the current one. */
  from: number;
  /** How many months, from the first, are paid. */
  paid?: number;
  /** Ids of labels. */
  labels?: string[];
}

/** Adds an installment through the API and answers its id. */
export const addInstallment = async (
  api: APIRequestContext,
  { title, amount, months, from, paid = 0, labels }: InstallmentData
): Promise<string> => {
  const monthlyPayments = Array.from({ length: months }, (_, i) => ({
    date: `${monthFromNow(from + i)}-05`,
    amount,
  }));
  const created = await api.post('/api/installments', {
    data: {
      title,
      amount: amount * months,
      monthCount: months,
      startDate: monthlyPayments[0].date,
      monthlyPayments,
      labels,
    },
  });
  expect(created.status()).toBe(201);
  const installment = (await created.json()) as {
    _id: string;
    monthlyPayments: { _id: string }[];
  };

  if (paid > 0) {
    const marked = await api.patch('/api/installments/payments', {
      data: {
        paid: true,
        payments: installment.monthlyPayments.slice(0, paid).map(({ _id }) => ({
          installmentId: installment._id,
          paymentId: _id,
        })),
      },
    });
    expect(marked.status()).toBe(200);
  }
  return installment._id;
};

/** Adds a label through the API and answers its id. */
export const addLabel = async (
  api: APIRequestContext,
  name: string,
  color = '#3A9A55'
): Promise<string> => {
  const created = await api.post('/api/labels', { data: { name, color } });
  expect(created.status()).toBe(201);
  return ((await created.json()) as { _id: string })._id;
};

export interface StoredLabel {
  _id: string;
  name: string;
  color: string;
}

/** The labels of the account, as the API answers them. */
export const storedLabels = async (
  api: APIRequestContext
): Promise<StoredLabel[]> =>
  (await (await api.get('/api/labels')).json()) as StoredLabel[];
