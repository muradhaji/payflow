import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { Button, Card, Title } from '@mantine/core';

import { sumAmounts, type Installment } from '@payflow/schemas';

import Amount from '../common/Amount/Amount';
import LabelChips from '../common/Label/LabelChips';
import ProgressRing from '../common/ProgressRing/ProgressRing';

import classes from './Dashboard.module.css';

/** The installments not finished yet, each with what is left of it. */
const ActiveInstallments = ({
  installments,
}: {
  installments: Installment[];
}) => {
  const { t } = useTranslation();

  const active = installments.filter((i) =>
    i.monthlyPayments.some((p) => !p.paid)
  );
  const finished = installments.length - active.length;

  return (
    <Card component='section' p={{ base: 'lg', sm: 'xl' }}>
      <div className={classes.sectionHeader}>
        <Title order={2}>{t('components.dashboard.installments.title')}</Title>
        <Button component={Link} to='/payments/all' variant='soft' size='sm'>
          {t('components.dashboard.installments.seeAll')}
        </Button>
      </div>

      {active.map(({ _id, title, labels, monthlyPayments }) => {
        const unpaid = monthlyPayments.filter((p) => !p.paid);

        return (
          <Link
            key={_id}
            to={`/payments/details/${_id}`}
            className={classes.item}
          >
            <ProgressRing payments={monthlyPayments} />
            <span className={classes.itemText}>
              <strong>{title}</strong>
              <LabelChips ids={labels}>
                <span className={classes.itemNote}>
                  {t('components.payments.progress', {
                    paid: monthlyPayments.length - unpaid.length,
                    total: monthlyPayments.length,
                  })}
                </span>
              </LabelChips>
            </span>
            <strong>
              <Amount value={sumAmounts(unpaid.map((p) => p.amount))} plain />
            </strong>
          </Link>
        );
      })}

      {finished > 0 && (
        <Link to='/payments/all' className={classes.finished}>
          {t('components.dashboard.installments.finished', { count: finished })}
        </Link>
      )}
    </Card>
  );
};

export default ActiveInstallments;
