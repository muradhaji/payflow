import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';

import { CURRENCIES, hasCents, type Currency } from '@payflow/schemas';

import { useCurrency } from '../hooks/useCurrency';

const NBSP = ' ';

/**
 * How amounts are written in a language: the digit separators and the
 * currency's sign before or after the number. English puts the sign first,
 * except for the manat; Azerbaijani puts it last. The separators are set here
 * because browsers do not agree on the ones of the `az` locale.
 */
export const amountStyle = (currency: Currency, language?: string) => {
  const sign = CURRENCIES[currency];
  const isEnglish = language === 'en';
  const signFirst = isEnglish && currency !== 'AZN';

  return {
    group: isEnglish ? ',' : NBSP,
    decimal: isEnglish ? '.' : ',',
    // A sign or code that ends in a letter needs a space: `CHF 100.00`.
    prefix: signFirst ? sign + (/\p{L}$/u.test(sign) ? NBSP : '') : '',
    suffix: signFirst ? '' : NBSP + sign,
  };
};

/**
 * An amount without its currency. Always 2 decimals, or none for a whole
 * amount in a currency without cents.
 */
export const formatNumber = (
  amount: number,
  currency: Currency,
  language?: string
): string => {
  const { group, decimal } = amountStyle(currency, language);
  const decimals = !hasCents(currency) && Number.isInteger(amount) ? 0 : 2;

  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
    .formatToParts(amount)
    .map(({ type, value }) => {
      if (type === 'group') return group;
      if (type === 'decimal') return decimal;
      return value;
    })
    .join('');
};

/**
 * An amount with its currency, e.g. `2,419.93 ₼` or `$2,419.93` in English
 * and `2 419,93 ₼` in Azerbaijani.
 */
export const formatAmount = (
  amount: number,
  currency: Currency,
  language?: string
): string => {
  const { prefix, suffix } = amountStyle(currency, language);

  return prefix + formatNumber(amount, currency, language) + suffix;
};

/**
 * `formatAmount` in the current language and the account's currency, or in
 * another one.
 */
export const useFormatAmount = () => {
  const { i18n } = useTranslation();
  const language = i18n.resolvedLanguage;
  const accountCurrency = useCurrency();

  return useCallback(
    (amount: number, currency = accountCurrency) =>
      formatAmount(amount, currency, language),
    [accountCurrency, language]
  );
};
