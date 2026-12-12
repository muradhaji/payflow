import { useTranslation } from 'react-i18next';

import { sumAmounts, type Installment } from '@payflow/schemas';

import { useCurrency } from '../../hooks/useCurrency';
import { formatAmount, formatNumber } from '../../utils/formatAmount';

import Hero from '../common/Hero/Hero';
import HeroAmount from '../common/Hero/HeroAmount';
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

  return (
    <Hero className={classes.hero}>
      <div className={classes.heroPart}>
        <h1 className={classes.heading}>
          <span className={classes.label}>
            {t('components.dashboard.left')}
          </span>
          <HeroAmount value={left} />
        </h1>
        <span className={classes.label}>
          {t('components.dashboard.paid', {
            paid: formatNumber(paid, currency, language),
            total: formatAmount(sumAmounts([left, paid]), currency, language),
          })}
        </span>
      </div>

      <YearBars payments={payments} />
    </Hero>
  );
};

export default LeftToPay;
