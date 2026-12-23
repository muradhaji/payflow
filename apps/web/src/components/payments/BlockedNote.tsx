import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import dayjs from 'dayjs';

import type { MonthlyPayment } from '@payflow/schemas';

import { useKeepLabelFilter } from './useLabelFilter';

import classes from './Payments.module.css';

/** Names the month to mark first, with a link to the tab that lists it. */
const BlockedNote = ({ payment }: { payment: MonthlyPayment }) => {
  const { t } = useTranslation();
  const keepFilter = useKeepLabelFilter();
  const date = dayjs(payment.date);

  const to = date.isBefore(dayjs(), 'month')
    ? '/payments/remaining'
    : `/payments/current?month=${date.format('YYYY-MM')}`;

  return (
    <Link to={keepFilter(to)} className={classes.blockedLink}>
      {t('components.paymentItem.blocked', { month: date.format('MMMM') })}
    </Link>
  );
};

export default BlockedNote;
