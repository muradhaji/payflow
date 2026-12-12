import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';

import { sumAmounts, type Installment } from '@payflow/schemas';

import { useCurrency } from '../../hooks/useCurrency';
import {
  amountStyle,
  formatAmount,
  formatNumber,
} from '../../utils/formatAmount';

import YearBars from './YearBars';

import classes from './Dashboard.module.css';

/** The blue panel: the amount left, and the payments of a year by month. */
const LeftToPay = ({ installments }: { installments: Installment[] }) => {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage;
  const currency = useCurrency();

  const payments = installments.flatMap((i) => i.monthlyPayments);
  const sum = (paid: boolean) =>
    sumAmounts(payments.filter((p) => p.paid === paid).map((p) => p.amount));
  const left = sum(false);
  const paid = sum(true);

  // The cents and a sign after them are written smaller. Whole amounts in a
  // currency without cents have none.
  const { prefix, suffix, decimal } = amountStyle(currency, language);
  const number = formatNumber(left, currency, language);
  const cents = number.at(-3) === decimal ? number.slice(-3) : '';
  const large = prefix + number.slice(0, number.length - cents.length);
  const small = cents + suffix;

  // The amount shrinks to fit the panel (see .left).
  const length = large.length + small.length / 2;

  return (
    <section className={classes.hero}>
      <div className={classes.heroPart}>
        <h1 className={classes.heading}>
          <span className={classes.label}>
            {t('components.dashboard.left')}
          </span>
          <span
            className={classes.left}
            style={{ '--length': length } as CSSProperties}
          >
            {large}
            <span className={classes.small}>{small}</span>
          </span>
        </h1>
        <span className={classes.label}>
          {t('components.dashboard.paid', {
            paid: formatNumber(paid, currency, language),
            total: formatAmount(sumAmounts([left, paid]), currency, language),
          })}
        </span>
      </div>

      <YearBars payments={payments} />
    </section>
  );
};

export default LeftToPay;
