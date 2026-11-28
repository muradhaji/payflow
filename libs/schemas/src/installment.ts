import { z } from 'zod';

import { INSTALLMENT_ERROR_MESSAGES as E } from './messages.js';
import { REGEX } from './regex.js';
import { VALIDATION } from './validation.js';

// Every message is an error code (see messages.ts). The API answers the first
// issue, so the checks are listed in the order they should be reported.
// A missing, null, empty, 0 or other "falsy" value counts as missing.

// Error for a value of the wrong type: "missing" if it is falsy.
const typeError = (required: string, wrongType: string) => ({
  error: (issue: { input?: unknown }) => (issue.input ? wrongType : required),
});

const title = z
  .string(typeError(E.TITLE_REQUIRED, E.TITLE_STRING))
  .min(1, E.TITLE_REQUIRED)
  .refine(
    (value) => value.trim().length >= VALIDATION.INSTALLMENT.TITLE_MIN_LENGTH,
    E.TITLE_MIN_LENGTH
  )
  .refine(
    (value) => value.trim().length <= VALIDATION.INSTALLMENT.TITLE_MAX_LENGTH,
    E.TITLE_MAX_LENGTH
  );

// A YYYY-MM-DD string that is a real date.
const date = (
  pattern: RegExp,
  required: string,
  wrongType: string,
  invalid: string
) =>
  z
    .string(typeError(required, wrongType))
    .min(1, required)
    .refine(
      (value) => pattern.test(value) && !isNaN(Date.parse(value)),
      invalid
    );

// A number above `min`; 0 counts as missing.
const amount = (
  required: string,
  wrongType: string,
  min: number,
  tooLow: string
) =>
  z
    .number(typeError(required, wrongType))
    .refine((value) => value !== 0, required)
    .gt(min, tooLow);

// Extra fields (_id, paid, paidDate from the edit form) are kept as sent:
// payment state is spec 005's topic.
export const monthlyPaymentSchema = z.looseObject(
  {
    date: date(
      REGEX.INSTALLMENT.MONTHLY_PAYMENT_DATE,
      E.MONTHLY_PAYMENT_DATE_REQUIRED,
      E.MONTHLY_PAYMENT_DATE_STRING,
      E.MONTHLY_PAYMENT_DATE_INVALID
    ),
    amount: amount(
      E.MONTHLY_PAYMENT_AMOUNT_REQUIRED,
      E.MONTHLY_PAYMENT_AMOUNT_NUMBER,
      VALIDATION.INSTALLMENT.MONTHLY_PAYMENT_AMOUNT_MIN,
      E.MONTHLY_PAYMENT_AMOUNT_POSITIVE
    ),
  },
  { error: E.MONTHLY_PAYMENT_INVALID }
);

// Body of create (POST) and update (PUT).
export const installmentSchema = z
  .object({
    title,
    amount: amount(
      E.AMOUNT_REQUIRED,
      E.AMOUNT_NUMBER,
      VALIDATION.INSTALLMENT.AMOUNT_MIN,
      E.AMOUNT_POSITIVE
    ),
    monthCount: z
      .number(typeError(E.MONTH_COUNT_REQUIRED, E.MONTH_COUNT_NUMBER))
      .refine((value) => value !== 0, E.MONTH_COUNT_REQUIRED)
      .min(VALIDATION.INSTALLMENT.MONTH_COUNT_MIN, E.MONTH_COUNT_MIN),
    startDate: date(
      REGEX.INSTALLMENT.START_DATE,
      E.START_DATE_REQUIRED,
      E.START_DATE_STRING,
      E.START_DATE_INVALID
    ),
    monthlyPayments: z.array(
      monthlyPaymentSchema,
      typeError(E.MONTHLY_PAYMENTS_REQUIRED, E.MONTHLY_PAYMENTS_ARRAY)
    ),
  })
  // Runs only when every field above is valid.
  .superRefine((installment, ctx) => {
    const { monthlyPayments, monthCount } = installment;

    if (monthlyPayments.length !== monthCount) {
      ctx.addIssue({
        code: 'custom',
        message: E.MONTHLY_PAYMENTS_COUNT_MISMATCH,
        path: ['monthlyPayments'],
      });
      return;
    }

    const total = monthlyPayments.reduce((sum, p) => sum + p.amount, 0);

    if (+total.toFixed(2) !== +installment.amount.toFixed(2)) {
      ctx.addIssue({
        code: 'custom',
        message: E.MONTHLY_PAYMENTS_TOTAL_MISMATCH,
        path: ['monthlyPayments'],
      });
    }
  });
