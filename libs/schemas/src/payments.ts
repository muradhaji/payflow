import { z } from 'zod';

import { INSTALLMENT_ERROR_MESSAGES as E } from './messages.js';
import { REGEX } from './regex.js';

// Body of PATCH /api/installments/payments: set the paid state of payments.
// Every message is an error code (see messages.ts); the API answers the first.

const objectId = z
  .string({ error: E.PAYMENT_ITEM_INVALID })
  .regex(REGEX.OBJECT_ID, E.PAYMENT_ITEM_INVALID);

// One payment, named by its installment and its own id. Anything else (null,
// a missing or malformed id) is one error, answered with the item's index.
const paymentRef = z.object(
  { installmentId: objectId, paymentId: objectId },
  { error: E.PAYMENT_ITEM_INVALID }
);

export const setPaymentsPaidSchema = z.object({
  // `false` is a valid value, so only a missing or null value is "required".
  paid: z.boolean({
    error: (issue) =>
      issue.input === undefined || issue.input === null
        ? E.PAID_REQUIRED
        : E.PAID_BOOLEAN,
  }),
  // A non-empty list, as the old toggle route required.
  payments: z
    .array(paymentRef, { error: E.UPDATE_PAYMENTS_ARRAY })
    .min(1, E.UPDATE_PAYMENTS_ARRAY),
});
