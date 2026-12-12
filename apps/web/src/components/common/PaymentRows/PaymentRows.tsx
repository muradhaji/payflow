import type { ReactNode } from 'react';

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
  /** Why the payments can't be selected; they then have no checkbox. */
  blockedNote?: ReactNode;
}

const DATE_FORMAT = 'D MMM YYYY';

/** Unpaid payments of earlier months are overdue, this month's are due now. */
const paymentStatus = ({ paid, date }: MonthlyPayment) => {
  if (paid) return null;
  if (dayjs(date).isBefore(dayjs(), 'month')) return 'overdue';
  return dayjs(date).isSame(dayjs(), 'month') ? 'dueNow' : null;
};

/** A list of payments to select: date, status or paid date, and amount. */
const PaymentRows = ({
  payments,
  isSelected,
  onToggle,
  blockedNote,
}: PaymentRowsProps) => {
  const { t } = useTranslation();

  return (
    <Stack gap={4}>
      {payments.map((payment) => {
        if (blockedNote) {
          return (
            <div key={payment._id} className={classes.row} data-blocked>
              <span className={classes.text}>
                <span className={utilStyles.capitalize}>
                  {dayjs(payment.date).format(DATE_FORMAT)}
                </span>
                <span className={classes.note}>{blockedNote}</span>
              </span>
              <Text span fw={650} className={classes.amount}>
                <Amount value={payment.amount} plain />
              </Text>
            </div>
          );
        }

        const selected = isSelected(payment._id);
        const status = paymentStatus(payment);

        return (
          <label
            key={payment._id}
            className={classes.row}
            data-selected={selected || undefined}
          >
            <Checkbox checked={selected} onChange={() => onToggle(payment)} />
            <span className={classes.text}>
              <span className={utilStyles.capitalize}>
                {dayjs(payment.date).format(DATE_FORMAT)}
              </span>
              {status && (
                <span className={classes.status} data-status={status}>
                  {t(`components.paymentItem.status.${status}`)}
                </span>
              )}
              {payment.paid && payment.paidDate && (
                <span className={classes.paidDate}>
                  {t('components.paymentItem.paidLabel', {
                    date: dayjs(payment.paidDate).format(DATE_FORMAT),
                  })}
                </span>
              )}
            </span>
            <Text span fw={650} className={classes.amount}>
              <Amount value={payment.amount} plain />
            </Text>
          </label>
        );
      })}
    </Stack>
  );
};

export default PaymentRows;
