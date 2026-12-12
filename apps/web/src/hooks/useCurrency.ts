import { DEFAULT_CURRENCY, type Currency } from '@payflow/schemas';

import { useAppSelector } from '../app/hooks';

// The account's currency (spec 012). Users stored before that spec have none
// until GET /api/auth/me answers.
export const useCurrency = (): Currency =>
  useAppSelector((state) => state.auth.user?.currency) ?? DEFAULT_CURRENCY;
