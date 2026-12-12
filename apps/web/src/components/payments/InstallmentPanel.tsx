import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { Card, RingProgress, Text } from '@mantine/core';

import {
  sumAmounts,
  type Installment,
  type MonthlyPayment,
} from '@payflow/schemas';

import Amount from '../common/Amount/Amount';

import classes from './Payments.module.css';

interface InstallmentPanelProps {
  installment: Installment;
  /** The payments the sum is about: the listed ones. */
  payments: MonthlyPayment[];
  /** Under the sum, e.g. Select all. */
  action?: ReactNode;
  children?: ReactNode;
}

/** An installment with its progress; the title opens its details. */
const InstallmentPanel = ({
  installment: { _id, title, monthlyPayments },
  payments,
  action,
  children,
}: InstallmentPanelProps) => {
  const { t } = useTranslation();

  const total = monthlyPayments.length;
  const paid = monthlyPayments.filter((p) => p.paid).length;

  return (
    <Card p='md' component='section'>
      <div className={classes.panelHeader}>
        <Link to={`/payments/details/${_id}`} className={classes.panelLink}>
          <RingProgress
            size={52}
            thickness={6}
            roundCaps
            rootColor='var(--pf-track)'
            sections={[
              { value: (paid / total) * 100, color: 'var(--pf-accent)' },
            ]}
            aria-hidden
          />
          <span className={classes.panelText}>
            <Text component='h2' size='lg' fw={650} lh={1.3}>
              {title}
            </Text>
            <Text span size='sm' c='dimmed'>
              {t('components.payments.progress', { paid, total })}
            </Text>
          </span>
        </Link>

        <div className={classes.panelSum}>
          <Text span size='lg' fw={650}>
            <Amount value={sumAmounts(payments.map((p) => p.amount))} plain />
          </Text>
          {action}
        </div>
      </div>

      {children}
    </Card>
  );
};

export default InstallmentPanel;
