import { useTranslation } from 'react-i18next';

import PaymentsCard from './PaymentsCard';

import type { Installment } from '@payflow/schemas';
import { IconFolderX } from '@tabler/icons-react';

const PaidPayments = ({ installment }: { installment: Installment }) => {
  const { t } = useTranslation();

  const buttonProps = {
    label: t('buttons.cancelPayments.label'),
    tooltip: t('buttons.cancelPayments.tooltip'),
    color: 'danger',
  };

  const emptyProps = {
    icon: <IconFolderX size={32} color='var(--pf-muted)' />,
    title: t('components.paymentsCard.paid.empty.title'),
  };

  return (
    <PaymentsCard
      title={t('components.paymentsCard.paid.cardTitle')}
      button={buttonProps}
      empty={emptyProps}
      filterCondition={(payment) => payment.paid}
      installment={installment}
      markPaid={false}
    />
  );
};

export default PaidPayments;
