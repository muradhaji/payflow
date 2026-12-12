import { Checkbox, Group, Text } from '@mantine/core';
import { useTranslation } from 'react-i18next';
import dayjs from 'dayjs';

import classes from './PaymentItem.module.css';
import utilStyles from '../../../styles/utils.module.css';
import type { MonthlyPayment } from '@payflow/schemas';

interface PaymentItemProps {
  payment: MonthlyPayment;
  isSelected: boolean;
  onToggle: (paymentId: string, paymentAmount: number) => void;
}

const PaymentItem = ({ payment, isSelected, onToggle }: PaymentItemProps) => {
  const { t } = useTranslation();

  const formattedDate = dayjs(payment.date).format('D MMM, YYYY');
  const formattedPaidDate = payment.paidDate
    ? dayjs(payment.paidDate).format('D MMM, YYYY')
    : null;

  return (
    <Group
      justify='space-between'
      wrap='nowrap'
      gap='xs'
      className={classes.wrapper}
      onClick={() => {
        onToggle(payment._id, payment.amount);
      }}
    >
      <Group align='center' wrap='nowrap' gap='sm'>
        <Checkbox
          checked={isSelected}
          onClick={(e) => {
            e.stopPropagation();
            onToggle(payment._id, payment.amount);
          }}
          readOnly
          size='sm'
        />
        <div>
          <Text size='sm' fw={500} className={utilStyles.capitalize}>
            {formattedDate}
          </Text>
          {payment.paid && formattedPaidDate && (
            <Text size='xs' c='brand' className={utilStyles.capitalize}>
              {t('components.paymentItem.paidLabel', {
                date: formattedPaidDate,
              })}
            </Text>
          )}
        </div>
      </Group>
      <Text fw={600} className={utilStyles.noWrap}>
        {payment.amount} ₼
      </Text>
    </Group>
  );
};

export default PaymentItem;
