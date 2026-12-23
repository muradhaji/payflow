import { useTranslation } from 'react-i18next';

import { Text } from '@mantine/core';

import { sumAmounts, type MonthlyPayment } from '@payflow/schemas';

import Amount from '../common/Amount/Amount';

import classes from './Payments.module.css';

/** What the listed payments add up to. */
const Total = ({ payments }: { payments: MonthlyPayment[] }) => {
  const { t } = useTranslation();

  return (
    <Text size='lg' className={classes.total}>
      <Text span inherit c='dimmed'>
        {t('components.payments.total')}
      </Text>{' '}
      <Text span inherit fw={700}>
        <Amount value={sumAmounts(payments.map((p) => p.amount))} />
      </Text>
    </Text>
  );
};

export default Total;
