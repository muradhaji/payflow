import type { TFunction } from 'i18next';

import { ERROR_MESSAGES } from '@payflow/schemas';

import i18n from '../i18n';

// The translated text of an error code from the API, or `fallback` for an
// unknown code (e.g. "Failed to complete payments.").
export const apiErrorMessage = (
  t: TFunction,
  code: unknown,
  fallback: string
): string =>
  typeof code === 'string' &&
  code !== ERROR_MESSAGES.UNKNOWN &&
  i18n.exists(`apiErrorMessages.${code}`)
    ? t(`apiErrorMessages.${code}`)
    : fallback;
