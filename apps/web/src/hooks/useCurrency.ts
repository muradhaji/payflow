import { DEFAULT_CURRENCY, hasCents, type Currency } from '@payflow/schemas';

import { useAppSelector } from '../app/hooks';

// The account's currency (spec 012). Users stored before that spec have none
// until GET /api/auth/me answers.
export const useCurrency = (): Currency =>
  useAppSelector((state) => state.auth.user?.currency) ?? DEFAULT_CURRENCY;

// The currency to split a total with. Only one without cents splits
// differently, so it is undefined for the others: changing between them must
// not rebuild a schedule the user has edited.
export const useSplitCurrency = (): Currency | undefined => {
  const currency = useCurrency();
  return hasCents(currency) ? undefined : currency;
};
