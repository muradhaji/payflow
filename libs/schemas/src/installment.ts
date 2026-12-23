import { z } from 'zod';

import { labelIdsSchema } from './label.js';
import { INSTALLMENT_ERROR_MESSAGES as E } from './messages.js';
import { hasAtMostTwoDecimals, sumAmounts, toMinorUnits } from './money.js';
import { REGEX } from './regex.js';
import { VALIDATION } from './validation.js';

// Every message is an error code (see messages.ts). The API answers the first
// issue, so the checks are listed in the order they should be reported.
// A missing, null or empty value counts as missing; 0 counts as too low.

// Error for a value of the wrong type: "missing" if it is falsy (e.g. '').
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

// A YYYY-MM-DD string that is a real calendar day (spec 006): z.iso.date()
// rejects days like 2026-02-30, which Date.parse rolls over into March.
const realDate = z.iso.date();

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
      (value) => pattern.test(value) && realDate.safeParse(value).success,
      invalid
    );

// Money: a number above `min`, with at most 2 decimals (spec 006).
const amount = (
  required: string,
  wrongType: string,
  min: number,
  tooLow: string,
  decimals: string
) =>
  z
    .number(typeError(required, wrongType))
    .gt(min, tooLow)
    .refine(hasAtMostTwoDecimals, decimals);

// For a check that compares fields: run it once these fields have no issues
// (and the value itself is an object: a root issue has an empty path).
export const fieldsValid =
  (...fields: string[]) =>
  (payload: { issues: { path?: PropertyKey[] }[] }) =>
    !payload.issues.some(
      (issue) => !issue.path?.length || fields.includes(String(issue.path[0]))
    );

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
      E.MONTHLY_PAYMENT_AMOUNT_POSITIVE,
      E.MONTHLY_PAYMENT_AMOUNT_DECIMALS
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
      E.AMOUNT_POSITIVE,
      E.AMOUNT_DECIMALS
    ),
    monthCount: z
      .number(typeError(E.MONTH_COUNT_REQUIRED, E.MONTH_COUNT_NUMBER))
      .min(VALIDATION.INSTALLMENT.MONTH_COUNT_MIN, E.MONTH_COUNT_MIN)
      .int(E.MONTH_COUNT_INTEGER),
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
    // Left out on update: the stored ones stay (spec 021).
    labels: labelIdsSchema.optional(),
  })
  // The checks that compare fields. Each runs as soon as the fields it reads
  // are valid, even if others are not, so a form can show every error at once.
  // The API answers the first issue, and field issues always come first. The
  // total is skipped while the count is wrong (its issue is on monthlyPayments).
  .refine(
    ({ monthlyPayments, monthCount }) => monthlyPayments.length === monthCount,
    {
      message: E.MONTHLY_PAYMENTS_COUNT_MISMATCH,
      path: ['monthlyPayments'],
      when: fieldsValid('monthCount', 'monthlyPayments'),
    }
  )
  .refine(
    ({ monthlyPayments, amount }) =>
      toMinorUnits(sumAmounts(monthlyPayments.map((p) => p.amount))) ===
      toMinorUnits(amount),
    {
      message: E.MONTHLY_PAYMENTS_TOTAL_MISMATCH,
      path: ['monthlyPayments'],
      when: fieldsValid('amount', 'monthlyPayments'),
    }
  );
