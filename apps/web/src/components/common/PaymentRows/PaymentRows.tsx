import { Checkbox, Stack, Text } from '@mantine/core';
import { useTranslation } from 'react-i18next';
import dayjs from 'dayjs';

import type { MonthlyPayment } from '@payflow/schemas';

import Amount from '../Amount/Amount';

import classes from './PaymentRows.module.css';
import utilStyles from '../../../styles/utils.module.css';

interface PaymentRowsProps {
  payments: MonthlyPayment[];
  isSelected: (paymentId: string) => boolean;
  onToggle: (payment: MonthlyPayment) => void;
}

const DATE_FORMAT = 'D MMM, YYYY';

/** A list of payments to select: date, paid date and amount. */
const PaymentRows = ({ payments, isSelected, onToggle }: PaymentRowsProps) => {
  const { t } = useTranslation();

  return (
    <Stack gap={4}>
      {payments.map((payment) => {
        const selected = isSelected(payment._id);

        return (
          <label
            key={payment._id}
            className={classes.row}
            data-selected={selected || undefined}
          >
            <Checkbox checked={selected} onChange={() => onToggle(payment)} />
            <span className={`${classes.date} ${utilStyles.capitalize}`}>
              {dayjs(payment.date).format(DATE_FORMAT)}
              {payment.paid && payment.paidDate && (
                <span className={classes.paidDate}>
                  {t('components.paymentItem.paidLabel', {
                    date: dayjs(payment.paidDate).format(DATE_FORMAT),
                  })}
                </span>
              )}
            </span>
            <Text span fw={650}>
              <Amount value={payment.amount} />
            </Text>
          </label>
        );
      })}
    </Stack>
  );
};

export default PaymentRows;
