import { useTranslation } from 'react-i18next';

import { Skeleton, Stack, Title } from '@mantine/core';

import { blockingPayment, type MonthlyPayment } from '@payflow/schemas';

import { useGetInstallmentsQuery, useGetLabelsQuery } from '../../api/client';

import EmptyState from '../common/EmptyState/EmptyState';
import AllInstallments from './AllInstallments';
import LabelFilter from './LabelFilter';
import MonthNav from './MonthNav';
import PaymentsList from './PaymentsList';
import PaymentTabs from './PaymentTabs';
import { isListed, type PaymentTab } from './tabs';
import { useLabelFilter } from './useLabelFilter';
import { useMonthParam } from './useMonthParam';

import classes from './Payments.module.css';

/** Every payment of the user, in four tabs (spec 022). */
const PaymentsPage = ({ tab }: { tab: PaymentTab }) => {
  const { t } = useTranslation();
  const { data: installments = [], isLoading: installmentsLoading } =
    useGetInstallmentsQuery();
  const { data: labels = [], isLoading: labelsLoading } = useGetLabelsQuery();
  // Also for the labels: before, a filter in the address would not apply.
  const isLoading = installmentsLoading || labelsLoading;
  const [month, setMonth] = useMonthParam();

  const filter = useLabelFilter(labels);
  const isFiltered = filter.selected.length > 0;
  const matching = installments.filter(filter.matches);
  const usedLabels = labels.filter(
    ({ _id }) =>
      filter.selected.includes(_id) ||
      installments.some((i) => i.labels.includes(_id))
  );

  const hasFilter = !isLoading && usedLabels.length > 0;

  const groups = matching
    .map((installment) => ({
      installment,
      payments: installment.monthlyPayments.filter((p) =>
        isListed(tab, p, month)
      ),
    }))
    .filter(({ payments }) => payments.length > 0)
    .map((group) => ({
      ...group,
      blockedBy: blockingPayment(
        group.installment.monthlyPayments,
        group.payments
      ),
    }));

  // By month: what is still to pay, then what is paid. Paid: the latest
  // payment first. Otherwise the oldest first.
  const inOrder = (a: MonthlyPayment, b: MonthlyPayment) =>
    tab === 'current'
      ? Number(a.paid) - Number(b.paid)
      : (tab === 'paid' ? -1 : 1) * a.date.localeCompare(b.date);
  groups.forEach(({ payments }) => payments.sort(inOrder));
  // The cards in the order of their first payment.
  groups.sort((a, b) => inOrder(a.payments[0], b.payments[0]));

  const renderContent = () => {
    if (isLoading) return <Skeleton h={320} radius='xl' />;

    if (groups.length === 0) {
      const texts = !installments.length
        ? 'noInstallments'
        : isFiltered
          ? 'noMatch'
          : tab === 'paid'
            ? 'nothingPaid'
            : 'caughtUp';
      return (
        <EmptyState
          title={t(`components.payments.empty.${texts}.title`)}
          description={t(`components.payments.empty.${texts}.description`)}
        />
      );
    }

    if (tab === 'all') return <AllInstallments installments={matching} />;

    return (
      <PaymentsList
        key={tab}
        selectionKey={`${month} ${filter.selected.join()}`}
        tab={tab}
        groups={groups}
        markPaid={tab !== 'paid'}
      />
    );
  };

  return (
    <Stack gap='md'>
      <Title order={1}>{t('components.payments.title')}</Title>
      <PaymentTabs active={tab} />
      {(tab === 'current' || hasFilter) && (
        <div className={classes.filters}>
          {tab === 'current' && (
            <MonthNav
              month={month}
              onChange={setMonth}
              installments={installments}
            />
          )}
          {hasFilter && (
            <LabelFilter
              labels={usedLabels}
              selected={filter.selected}
              onToggle={filter.toggle}
              onClear={filter.clear}
            />
          )}
        </div>
      )}
      {renderContent()}
    </Stack>
  );
};

export default PaymentsPage;
