import { useTranslation } from 'react-i18next';

import PaymentsCard from './PaymentsCard';

import type { Installment } from '@payflow/schemas';
import { IconFolderCheck } from '@tabler/icons-react';

const UnpaidPayments = ({ installment }: { installment: Installment }) => {
  const { t } = useTranslation();

  const buttonProps = {
    label: t('buttons.completePayments.label'),
    tooltip: t('buttons.completePayments.tooltip'),
    color: 'brand',
  };

  const emptyProps = {
    icon: <IconFolderCheck size={32} color='var(--pf-muted)' />,
    title: t('components.paymentsCard.unpaid.empty.title'),
  };

  return (
    <PaymentsCard
      title={t('components.paymentsCard.unpaid.cardTitle')}
      button={buttonProps}
      empty={emptyProps}
      filterCondition={(payment) => !payment.paid}
      installment={installment}
      markPaid={true}
    />
  );
};

export default UnpaidPayments;
