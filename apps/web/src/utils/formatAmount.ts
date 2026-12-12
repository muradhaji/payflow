import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';

/** Every amount is in manats until accounts get a currency (spec 012). */
export const DEFAULT_CURRENCY = 'AZN';

export const NBSP = '\u00A0';

/** Digit separators per language, also used by the amount fields. */
export const amountSeparators = (language?: string) =>
  language === 'en'
    ? { group: ',', decimal: '.' }
    : { group: NBSP, decimal: ',' };

export const currencySymbol = (currency = DEFAULT_CURRENCY) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    currencyDisplay: 'narrowSymbol',
  })
    .formatToParts(0)
    .find((part) => part.type === 'currency')?.value ?? currency;

/**
 * An amount with its currency and always 2 decimals: `2,419.93 ₼` in English,
 * `2 419,93 ₼` in Azerbaijani. The separators are set here because browsers
 * do not agree on the ones of the `az` locale.
 */
export const formatAmount = (
  amount: number,
  language?: string,
  currency = DEFAULT_CURRENCY
): string => {
  const { group, decimal } = amountSeparators(language);

  const number = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
    .formatToParts(amount)
    .map(({ type, value }) => {
      if (type === 'group') return group;
      if (type === 'decimal') return decimal;
      return value;
    })
    .join('');

  const symbol = currencySymbol(currency);

  // English puts the symbol first, except for the manat.
  return language === 'en' && currency !== 'AZN'
    ? `${symbol}${number}`
    : `${number}${NBSP}${symbol}`;
};

/** `formatAmount` in the current language, for texts that contain an amount. */
export const useFormatAmount = () => {
  const { i18n } = useTranslation();
  const language = i18n.resolvedLanguage;

  return useCallback(
    (amount: number, currency?: string) =>
      formatAmount(amount, language, currency),
    [language]
  );
};
