import { useTranslation } from 'react-i18next';
import dayjs from 'dayjs';

import { RingProgress, Text } from '@mantine/core';

import { sumAmounts, type Installment } from '@payflow/schemas';

import { useFormatAmount } from '../../../utils/formatAmount';

import Hero from '../../common/Hero/Hero';
import HeroAmount from '../../common/Hero/HeroAmount';

import classes from './InstallmentDetails.module.css';

/** The blue panel: what is left of the installment, and its progress. */
const InstallmentSummary = ({
  installment: { title, amount, startDate, monthlyPayments },
}: {
  installment: Installment;
}) => {
  const { t } = useTranslation();
  const formatAmount = useFormatAmount();

  const unpaid = monthlyPayments.filter((p) => !p.paid);
  const total = monthlyPayments.length;
  const paid = total - unpaid.length;
  const start = dayjs(startDate);

  return (
    <Hero className={classes.hero}>
      <div className={classes.summary}>
        <h1 className={classes.heading}>
          <span className={classes.title}>{title}</span>
          <HeroAmount
            value={sumAmounts(unpaid.map((p) => p.amount))}
            size='md'
          />
        </h1>
        <span className={classes.leftOf}>
          {t('components.installments.details.leftOf', {
            total: formatAmount(amount),
          })}
        </span>
        <span className={classes.start}>
          {t(
            `components.installments.details.${start.isAfter(dayjs(), 'day') ? 'starts' : 'started'}`,
            { date: start.format('D MMM YYYY') }
          )}
        </span>
      </div>

      <RingProgress
        className={classes.ring}
        size={112}
        thickness={14}
        rootColor='var(--pf-hero-soft)'
        // Round ends would draw a dot for nothing paid.
        roundCaps={paid > 0}
        sections={[{ value: (paid / total) * 100, color: 'var(--pf-on-hero)' }]}
        role='img'
        aria-label={t('components.payments.progress', { paid, total })}
        label={
          <Text ta='center' size='xl' fw={700}>
            {paid}/{total}
          </Text>
        }
      />
    </Hero>
  );
};

export default InstallmentSummary;
