import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';

import { useCurrency } from '../../../hooks/useCurrency';
import { amountStyle, formatNumber } from '../../../utils/formatAmount';

import classes from './Hero.module.css';

/**
 * The large amount of a Hero. It shrinks to the width of the nearest element
 * with `container-type: inline-size`, so a long one never overflows.
 */
const HeroAmount = ({
  value,
  size = 'lg',
}: {
  value: number;
  size?: 'md' | 'lg';
}) => {
  const { i18n } = useTranslation();
  const language = i18n.resolvedLanguage;
  const currency = useCurrency();

  // The cents and a sign after them are written smaller. Whole amounts in a
  // currency without cents have none.
  const { prefix, suffix, decimal } = amountStyle(currency, language);
  const number = formatNumber(value, currency, language);
  const cents = number.at(-3) === decimal ? number.slice(-3) : '';
  const large = prefix + number.slice(0, number.length - cents.length);
  const small = cents + suffix;

  return (
    <span
      className={classes.amount}
      data-size={size}
      style={{ '--length': large.length + small.length / 2 } as CSSProperties}
    >
      {large}
      <span className={classes.small}>{small}</span>
    </span>
  );
};

export default HeroAmount;
