import { useTranslation } from 'react-i18next';

import { Skeleton, Stack, Title } from '@mantine/core';

import { blockingPayment } from '@payflow/schemas';

import { useGetInstallmentsQuery } from '../../api/client';

import EmptyState from '../common/EmptyState/EmptyState';
import AllInstallments from './AllInstallments';
import MonthNav from './MonthNav';
import PaymentsList from './PaymentsList';
import PaymentTabs from './PaymentTabs';
import { isListed, type PaymentTab } from './tabs';
import { useMonthParam } from './useMonthParam';

/** Every payment of the user, in five tabs (spec 013). */
const PaymentsPage = ({ tab }: { tab: PaymentTab }) => {
  const { t } = useTranslation();
  const { data: installments = [], isLoading } = useGetInstallmentsQuery();
  const [month, setMonth] = useMonthParam();

  const groups = installments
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

  const renderContent = () => {
    if (isLoading) return <Skeleton h={320} radius='xl' />;

    if (groups.length === 0) {
      const texts = !installments.length
        ? 'noInstallments'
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

    if (tab === 'all') return <AllInstallments installments={installments} />;

    return (
      <PaymentsList
        key={`${tab} ${month}`}
        groups={groups}
        markPaid={tab !== 'paid'}
      />
    );
  };

  return (
    <Stack gap='md'>
      <Title order={1}>{t('components.payments.title')}</Title>
      <PaymentTabs active={tab} />
      {tab === 'current' && (
        <MonthNav
          month={month}
          onChange={setMonth}
          installments={installments}
        />
      )}
      {renderContent()}
    </Stack>
  );
};

export default PaymentsPage;
