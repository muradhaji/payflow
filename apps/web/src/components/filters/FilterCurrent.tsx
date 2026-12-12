import { useCallback, useState } from 'react';

import { useTranslation } from 'react-i18next';
import dayjs from 'dayjs';

import type { MonthlyPayment } from '@payflow/schemas';

import { useGetInstallmentsQuery } from '../../api/client';
import { useInstallmenstsDateRange } from '../../hooks/useInstallmentsDateRange';

import MonthSelector from '../common/MonthSelector/MonthSelector';
import FilteredPayments from './FilteredPayments';

const FilterCurrent = () => {
  const { t } = useTranslation();

  const { data: installments = [] } = useGetInstallmentsQuery();
  const [minDate, maxDate] = useInstallmenstsDateRange(installments);

  const [month, setMonth] = useState<string>(dayjs().format('YYYY-MM'));

  const isUnpaidInMonth = useCallback(
    (p: MonthlyPayment) =>
      !p.paid && dayjs(p.date).isSame(dayjs(month), 'month'),
    [month]
  );

  return (
    <FilteredPayments
      type='current'
      breadcrumb={t('breadcrumbs.filterCurrent')}
      filter={isUnpaidInMonth}
      markPaid
      totalLabel={t('components.filters.current.totalLabel', {
        month: dayjs(month).format('MMMM'),
      })}
      renderControl={(clearSelection) => (
        <MonthSelector
          value={month}
          onChange={(newMonth) => {
            setMonth(newMonth);
            clearSelection();
          }}
          minDate={minDate}
          maxDate={maxDate}
          tooltip={t('tooltips.monthSelector')}
        />
      )}
    />
  );
};

export default FilterCurrent;
