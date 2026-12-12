import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import dayjs from 'dayjs';

import { sumAmounts, type Installment } from '@payflow/schemas';

import Amount from '../common/Amount/Amount';
import { isListed, PAYMENT_TABS } from '../payments/tabs';

import classes from './Dashboard.module.css';

/** The amount behind each tab of Payments, and its share of the total. */
const TabCards = ({ installments }: { installments: Installment[] }) => {
  const { t } = useTranslation();

  const payments = installments.flatMap((i) => i.monthlyPayments);
  const total = sumAmounts(payments.map((p) => p.amount));
  const month = dayjs().format('YYYY-MM');

  const cards = PAYMENT_TABS.map((tab) => ({
    tab,
    amount: sumAmounts(
      payments.filter((p) => isListed(tab, p, month)).map((p) => p.amount)
    ),
  })).filter(({ tab, amount }) => tab !== 'overdue' || amount > 0);

  return (
    <div className={classes.cards}>
      {cards.map(({ tab, amount }) => (
        <Link
          key={tab}
          to={`/payments/${tab}`}
          className={classes.card}
          data-tab={tab}
        >
          <span className={classes.cardTop}>
            <strong>{t(`components.payments.tabs.${tab}`)}</strong>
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

export default TabCards;
