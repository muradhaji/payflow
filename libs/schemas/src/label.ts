import { z } from 'zod';

import { LABEL_ERROR_MESSAGES as E } from './messages.js';
import { REGEX } from './regex.js';
import { VALIDATION } from './validation.js';

// Labels (spec 021). Every message is an error code (see messages.ts).

/**
 * What makes two names the same: upper and lower case don't matter. The
 * Azerbaijani pairs İ/i and I/ı become one letter, because lower case alone
 * would keep "İş" and "iş" apart.
 */
export const labelNameKey = (name: string): string =>
  name
    .trim()
    .normalize('NFC')
    .toLowerCase()
    .replace(/i\u0307/g, 'i')
    .replace(/ı/g, 'i');

// Body of POST /api/labels and PUT /api/labels/:id.
export const labelSchema = z.object({
  name: z
    .string(E.LABEL_NAME_REQUIRED)
    .refine((value) => value.trim().length > 0, E.LABEL_NAME_REQUIRED)
    .refine(
      (value) => value.trim().length <= VALIDATION.LABEL.NAME_MAX_LENGTH,
      E.LABEL_NAME_MAX_LENGTH
    ),
  color: z
    .string(E.LABEL_COLOR_INVALID)
    .regex(REGEX.LABEL_COLOR, E.LABEL_COLOR_INVALID),
});

// The labels of an installment, by id. Whether they exist is the API's check.
export const labelIdsSchema = z.array(
  z.string(E.LABELS_INVALID).regex(REGEX.OBJECT_ID, E.LABELS_INVALID),
  E.LABELS_INVALID
);
