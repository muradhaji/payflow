import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import dayjs from 'dayjs';

import { Button, Card, Text, Title } from '@mantine/core';

import { sumAmounts, type Installment } from '@payflow/schemas';

import { useSetPaymentsPaid } from '../../hooks/useSetPaymentsPaid';
import { useFormatAmount } from '../../utils/formatAmount';

import Amount from '../common/Amount/Amount';

import classes from './Dashboard.module.css';

/**
 * The unpaid payments up to the end of this month, oldest first, with one
 * button for all. They are always the oldest unpaid ones of each installment,
 * so the order rule (spec 007) never refuses them.
 */
const DueNow = ({ installments }: { installments: Installment[] }) => {
  const { t, i18n } = useTranslation();
  const formatAmount = useFormatAmount();
  const { submit, isLoading } = useSetPaymentsPaid();

  const due = installments
    .flatMap(({ _id, title, monthlyPayments }) =>
      monthlyPayments
        .filter((p) => !p.paid && !dayjs(p.date).isAfter(dayjs(), 'month'))
        .map((payment) => ({ installmentId: _id, title, payment }))
    )
    .sort((a, b) => a.payment.date.localeCompare(b.payment.date));

  const total = sumAmounts(due.map(({ payment }) => payment.amount));

  const markAll = () =>
    submit(
      due.map(({ installmentId, payment }) => ({
        installmentId,
        paymentId: payment._id,
        paymentAmount: payment.amount,
      })),
      true
    );

  return (
    <Card component='section' p={{ base: 'lg', sm: 'xl' }}>
      <div className={classes.sectionHeader}>
        <Title order={2}>{t('components.dashboard.due.title')}</Title>
        {due.length > 0 && (
          <Button
            variant='strong'
            size='sm'
            onClick={markAll}
            loading={isLoading}
          >
            {t('buttons.markPaid.label')} {formatAmount(total)}
          </Button>
        )}
      </div>

      {due.length === 0 && (
        <Text c='dimmed'>{t('components.dashboard.due.empty')}</Text>
      )}

      {due.map(({ installmentId, title, payment }) => {
        const isOverdue = dayjs(payment.date).isBefore(dayjs(), 'month');

        return (
          <Link
            key={payment._id}
            to={`/payments/details/${installmentId}`}
            className={classes.item}
            data-overdue={isOverdue || undefined}
          >
            <span className={classes.letter} aria-hidden>
              {title.slice(0, 1).toLocaleUpperCase(i18n.resolvedLanguage)}
            </span>
            <span className={classes.itemText}>
              <strong>{title}</strong>
              <span className={classes.itemNote}>
                {t(
                  `components.dashboard.due.${isOverdue ? 'overdue' : 'date'}`,
                  {
                    date: dayjs(payment.date).format('D MMM YYYY'),
                  }
                )}
              </span>
            </span>
            <strong>
              <Amount value={payment.amount} plain />
            </strong>
          </Link>
        );
      })}
    </Card>
  );
};

export default DueNow;
