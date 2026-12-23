import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import dayjs from 'dayjs';

import {
  sumAmounts,
  type Installment,
  type MonthlyPayment,
} from '@payflow/schemas';

import Amount from '../common/Amount/Amount';
import type { PaymentTab } from '../payments/tabs';

import classes from './Dashboard.module.css';

interface AmountCard {
  name: 'overdue' | 'month' | 'unpaid' | 'paid' | 'all';
  /** The tab of Payments it opens. */
  tab: PaymentTab;
  counts: (payment: MonthlyPayment) => boolean;
}

// Not the same as the tabs: Overdue has none of its own, and This month
// counts only what is still to pay (spec 022).
const CARDS: AmountCard[] = [
  {
    name: 'overdue',
    tab: 'remaining',
    counts: (p) => !p.paid && dayjs(p.date).isBefore(dayjs(), 'month'),
  },
  {
    name: 'month',
    tab: 'current',
    counts: (p) => !p.paid && dayjs(p.date).isSame(dayjs(), 'month'),
  },
  { name: 'unpaid', tab: 'remaining', counts: (p) => !p.paid },
  { name: 'paid', tab: 'paid', counts: (p) => p.paid },
  { name: 'all', tab: 'all', counts: () => true },
];

/** Amounts with their share of the total; each opens a tab of Payments. */
const AmountCards = ({ installments }: { installments: Installment[] }) => {
  const { t } = useTranslation();

  const payments = installments.flatMap((i) => i.monthlyPayments);
  const total = sumAmounts(payments.map((p) => p.amount));

  const cards = CARDS.map(({ name, tab, counts }) => ({
    name,
    tab,
    amount: sumAmounts(payments.filter(counts).map((p) => p.amount)),
  })).filter(({ name, amount }) => name !== 'overdue' || amount > 0);

  return (
    <div className={classes.cards}>
      {cards.map(({ name, tab, amount }) => (
        <Link
          key={name}
          to={`/payments/${tab}`}
          className={classes.card}
          data-card={name}
        >
          <span className={classes.cardTop}>
            <strong>{t(`components.dashboard.cards.${name}`)}</strong>
            <span>{Math.round((amount / total) * 100)}%</span>
          </span>
          <strong className={classes.cardAmount}>
            <Amount value={amount} plain />
          </strong>
        </Link>
      ))}
    </div>
  );
};

export default AmountCards;
