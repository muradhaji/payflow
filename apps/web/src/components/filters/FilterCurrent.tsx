import { useState } from 'react';

import dayjs from 'dayjs';

import { useTranslation } from 'react-i18next';

import {
  Badge,
  Button,
  Grid,
  Loader,
  LoadingOverlay,
  Skeleton,
  Tooltip,
} from '@mantine/core';

import {
  IconFolderCheck,
  IconSquareCheck,
  IconSquareCheckFilled,
} from '@tabler/icons-react';

import utilStyles from '../../styles/utils.module.css';

import FilteredPaymentsCard from './FilteredPaymentsCard/FilteredPaymentsCard';
import MonthSelector from '../common/MonthSelector/MonthSelector';
import PageHeader from '../common/PageHeader/PageHeader';
import EmptyState from '../common/EmptyState/EmptyState';

import FilterHeader from './FilterHeader/FilterHeader';

import { useGetInstallmentsQuery } from '../../api/client';
import { useSetPaymentsPaid } from '../../hooks/useSetPaymentsPaid';

import { useInstallmenstsDateRange } from '../../hooks/useInstallmentsDateRange';
import { useSelectedPayments } from '../../hooks/useSelectedPayments';
import { useFilteredInstallments } from '../../hooks/useFilteredInstallments';
import { useThemeColors } from '../../hooks/useThemeColors';
import { sumAmounts } from '@payflow/schemas';

const FilterCurrent = () => {
  const { t } = useTranslation();
  const { themedColor } = useThemeColors();

  const { data: installments = [], isLoading: fetchInstallmentsLoading } =
    useGetInstallmentsQuery();
  const { submit, isLoading: completePaymentsLoading } = useSetPaymentsPaid();

  const [currentMonth, setCurrentMonth] = useState<string>(
    dayjs().format('YYYY-MM')
  );

  const [minDate, maxDate] = useInstallmenstsDateRange(installments);

  const filteredInstallments = useFilteredInstallments(
    installments,
    (p) => !p.paid && dayjs(p.date).isSame(dayjs(currentMonth), 'month')
  );

  const {
    isSelected,
    isAllSelected,
    selectedPayments,
    selectedPaymentsAmount,
    togglePayment,
    togglePaymentsByInstallment,
    toggleAll,
    clearAll,
  } = useSelectedPayments({ installments: filteredInstallments });

  const handleMonthChange = (newMonth: string) => {
    setCurrentMonth(newMonth);
    clearAll();
  };

  const handleSubmit = async () => {
    await submit(selectedPayments, true);
    clearAll();
  };

  return (
    <>
      <PageHeader
        title={t('components.filters.current.pageTitle')}
        breadcrumbs={[
          { label: t('breadcrumbs.payments'), to: '/payments' },
          {
            label: t('breadcrumbs.filterCurrent'),
            to: '/payments/current',
            active: true,
          },
        ]}
        actions={[
          <MonthSelector
            value={currentMonth}
            onChange={handleMonthChange}
            minDate={minDate}
            maxDate={maxDate}
            tooltip={t('tooltips.monthSelector')}
          />,
          <Tooltip label={t('buttons.selectAll.tooltip')}>
            <Button
              variant='light'
              size='xs'
              onClick={toggleAll}
              leftSection={
                isAllSelected ? <IconSquareCheckFilled /> : <IconSquareCheck />
              }
            >
              {t('buttons.selectAll.label')}
            </Button>
          </Tooltip>,
          <Tooltip label={t('buttons.completePayments.tooltip')}>
            <Button
              variant='filled'
              color={themedColor('blue', 'blue.4')}
              size='xs'
              onClick={handleSubmit}
              disabled={!(selectedPaymentsAmount > 0)}
              rightSection={
                selectedPaymentsAmount > 0 && (
                  <Badge variant='white' color={themedColor('blue', 'blue.4')}>
                    {` ${selectedPaymentsAmount} ₼`}
                  </Badge>
                )
              }
              loading={completePaymentsLoading}
              loaderProps={{
                children: <Loader size='sm' type='dots' color='white' />,
              }}
            >
              {t('buttons.completePayments.label')}
            </Button>
          </Tooltip>,
        ]}
      />

      <Skeleton visible={fetchInstallmentsLoading}>
        {filteredInstallments.length > 0 ? (
          <>
            <FilterHeader
              title={t('components.filters.current.totalLabel', {
                month: dayjs(currentMonth).format('MMMM'),
              })}
              amount={sumAmounts(
                filteredInstallments
                  .flatMap((i) => i.monthlyPayments)
                  .map((p) => p.amount)
              )}
              type='current'
            />

            <Grid align='flex-start' pos={'relative'}>
              <LoadingOverlay
                loaderProps={{ children: <></> }}
                visible={completePaymentsLoading}
                className={utilStyles.radiusSm}
              />
              {filteredInstallments.map((installment) => (
                <Grid.Col
                  key={installment._id}
                  span={{ base: 12, sm: 6, md: 4 }}
                >
                  <FilteredPaymentsCard
                    {...installment}
                    togglePayment={togglePayment}
                    toggleAllPayments={togglePaymentsByInstallment}
                    isSelected={isSelected}
                    type='current'
                  />
                </Grid.Col>
              ))}
            </Grid>
          </>
        ) : (
          <EmptyState
            icon={<IconFolderCheck size={48} color='gray' />}
            title={t('components.filters.current.empty.title')}
            description={t('components.filters.current.empty.description')}
          />
        )}
      </Skeleton>
    </>
  );
};

export default FilterCurrent;
