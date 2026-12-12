import { useTranslation } from 'react-i18next';

import type { MonthlyPayment } from '@payflow/schemas';

import FilteredPayments from './FilteredPayments';

const isPaid = (p: MonthlyPayment) => p.paid;

const FilterPaid = () => {
  const { t } = useTranslation();

  return (
    <FilteredPayments
      type='paid'
      breadcrumb={t('breadcrumbs.filterPaid')}
      filter={isPaid}
      markPaid={false}
    />
  );
};

export default FilterPaid;
