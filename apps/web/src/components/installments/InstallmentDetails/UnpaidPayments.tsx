import { useTranslation } from 'react-i18next';

import PaymentsCard from './PaymentsCard';

import type { Installment } from '@payflow/schemas';
import { IconFolderCheck } from '@tabler/icons-react';
import { useThemeColors } from '../../../hooks/useThemeColors';

const UnpaidPayments = ({ installment }: { installment: Installment }) => {
  const { t } = useTranslation();
  const { themedColor } = useThemeColors();

  const buttonProps = {
    label: t('buttons.completePayments.label'),
    tooltip: t('buttons.completePayments.tooltip'),
    color: themedColor('blue', 'blue.4'),
  };

  const emptyProps = {
    icon: <IconFolderCheck size={32} color='gray' />,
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
