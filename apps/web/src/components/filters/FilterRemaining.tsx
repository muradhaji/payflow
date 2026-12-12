import { useTranslation } from 'react-i18next';

import type { MonthlyPayment } from '@payflow/schemas';

import FilteredPayments from './FilteredPayments';

const isUnpaid = (p: MonthlyPayment) => !p.paid;

const FilterRemaining = () => {
  const { t } = useTranslation();

  return (
    <FilteredPayments
      type='remaining'
      breadcrumb={t('breadcrumbs.filterRemaining')}
      filter={isUnpaid}
      markPaid={true}
    />
  );
};

export default FilterRemaining;
