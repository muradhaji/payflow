import type { ReactNode } from 'react';

import { useTranslation } from 'react-i18next';

import { Grid, LoadingOverlay, Skeleton } from '@mantine/core';

import { sumAmounts, type MonthlyPayment } from '@payflow/schemas';

import { useGetInstallmentsQuery } from '../../api/client';
import { useFilteredInstallments } from '../../hooks/useFilteredInstallments';
import { useSelectedPayments } from '../../hooks/useSelectedPayments';
import { useSetPaymentsPaid } from '../../hooks/useSetPaymentsPaid';

import type { FilterType } from '../../constants/filterColors';

import EmptyState from '../common/EmptyState/EmptyState';
import PageHeader from '../common/PageHeader/PageHeader';
import {
  SelectAllButton,
  SetPaidButton,
} from '../common/SelectionActions/SelectionActions';
import FilteredPaymentsCard from './FilteredPaymentsCard/FilteredPaymentsCard';
import FilterHeader from './FilterHeader/FilterHeader';

import utilStyles from '../../styles/utils.module.css';

interface FilteredPaymentsProps {
  type: Exclude<FilterType, 'all'>;
  breadcrumb: string;
  filter: (payment: MonthlyPayment) => boolean;
  /** The paid state the button sets. */
  markPaid: boolean;
  totalLabel?: string;
  /** An extra control in the page header; it can clear the selection. */
  renderControl?: (clearSelection: () => void) => ReactNode;
}

/** One payments view: the payments that match `filter`, by installment. */
const FilteredPayments = ({
  type,
  breadcrumb,
  filter,
  markPaid,
  totalLabel,
  renderControl,
}: FilteredPaymentsProps) => {
  const { t } = useTranslation();

  const { data: installments = [], isLoading: fetchLoading } =
    useGetInstallmentsQuery();
  const { submit, isLoading: submitLoading } = useSetPaymentsPaid();

  const filteredInstallments = useFilteredInstallments(installments, filter);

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

  const handleSubmit = async () => {
    await submit(selectedPayments, markPaid);
    clearAll();
  };

  return (
    <>
      <PageHeader
        title={t(`components.filters.${type}.pageTitle`)}
        breadcrumbs={[
          { label: t('breadcrumbs.payments'), to: '/payments' },
          { label: breadcrumb, to: `/payments/${type}`, active: true },
        ]}
        actions={
          <>
            {renderControl?.(clearAll)}
            <SelectAllButton
              isAllSelected={isAllSelected}
              onToggleAll={toggleAll}
            />
            <SetPaidButton
              markPaid={markPaid}
              amount={selectedPaymentsAmount}
              loading={submitLoading}
              onClick={handleSubmit}
            />
          </>
        }
      />

      <Skeleton visible={fetchLoading}>
        {filteredInstallments.length > 0 ? (
          <>
            <FilterHeader
              title={totalLabel ?? t(`components.filters.${type}.totalLabel`)}
              amount={sumAmounts(
                filteredInstallments
                  .flatMap((i) => i.monthlyPayments)
                  .map((p) => p.amount)
              )}
              type={type}
            />

            <Grid align='flex-start' pos='relative'>
              <LoadingOverlay
                loaderProps={{ children: <></> }}
                visible={submitLoading}
                className={utilStyles.radiusSm}
              />
              {filteredInstallments.map((installment) => (
                <Grid.Col
                  key={installment._id}
                  span={{ base: 12, sm: 6, md: 4 }}
                >
                  <FilteredPaymentsCard
                    installment={installment}
                    togglePayment={togglePayment}
                    toggleAllPayments={togglePaymentsByInstallment}
                    isSelected={isSelected}
                  />
                </Grid.Col>
              ))}
            </Grid>
          </>
        ) : (
          <EmptyState
            title={t(`components.filters.${type}.empty.title`)}
            description={t(`components.filters.${type}.empty.description`)}
          />
        )}
      </Skeleton>
    </>
  );
};

export default FilteredPayments;
