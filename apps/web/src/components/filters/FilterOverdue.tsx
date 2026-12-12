import { useTranslation } from 'react-i18next';
import dayjs from 'dayjs';

import type { MonthlyPayment } from '@payflow/schemas';

import FilteredPayments from './FilteredPayments';

const isOverdue = (p: MonthlyPayment) =>
  !p.paid && dayjs(p.date).isBefore(dayjs(), 'month');

const FilterOverdue = () => {
  const { t } = useTranslation();

  return (
    <FilteredPayments
      type='overdue'
      breadcrumb={t('breadcrumbs.filterOverdue')}
      filter={isOverdue}
      markPaid={true}
    />
  );
};

export default FilterOverdue;
