import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { Button, Card, Title } from '@mantine/core';

import { sumAmounts, type Installment } from '@payflow/schemas';

import Amount from '../common/Amount/Amount';
import ProgressRing from '../common/ProgressRing/ProgressRing';

import classes from './Dashboard.module.css';

const SHOWN = 3;

/** The unfinished installments closest to their end (spec 022). */
const AlmostFinished = ({ installments }: { installments: Installment[] }) => {
  const { t } = useTranslation();

  const unfinished = installments
    .map(({ _id, title, monthlyPayments }) => {
      const unpaid = monthlyPayments.filter((p) => !p.paid);
      return {
        _id,
        title,
        monthlyPayments,
        paid: monthlyPayments.length - unpaid.length,
        left: sumAmounts(unpaid.map((p) => p.amount)),
      };
    })
    .filter(({ paid, monthlyPayments }) => paid < monthlyPayments.length);
  const finished = installments.length - unfinished.length;

  // The highest paid share first; when equal, the smallest amount left.
  const share = ({ paid, monthlyPayments }: (typeof unfinished)[number]) =>
    paid / monthlyPayments.length;
  const closest = [...unfinished]
    .sort((a, b) => share(b) - share(a) || a.left - b.left)
    .slice(0, SHOWN);

  return (
    <Card component='section' p={{ base: 'lg', sm: 'xl' }}>
      <div className={classes.sectionHeader}>
        <Title order={2}>
          {t('components.dashboard.almostFinished.title')}
        </Title>
        {unfinished.length > 0 && (
          <Button component={Link} to='/payments/all' variant='soft' size='sm'>
            {t('components.dashboard.almostFinished.seeAll', {
              count: unfinished.length,
            })}
          </Button>
        )}
      </div>

      {closest.map(({ _id, title, monthlyPayments, paid, left }) => (
        <Link
          key={_id}
          to={`/payments/details/${_id}`}
          className={classes.item}
        >
          <ProgressRing payments={monthlyPayments} />
          <span className={classes.itemText}>
            <strong>{title}</strong>
            <span className={classes.itemNote}>
              {t('components.payments.progress', {
                paid,
                total: monthlyPayments.length,
              })}
            </span>
          </span>
          <strong>
            <Amount value={left} plain />
          </strong>
        </Link>
      ))}

      {finished > 0 && (
        <Link to='/payments/all' className={classes.finished}>
          {t('components.dashboard.almostFinished.finished', {
            count: finished,
          })}
        </Link>
      )}
    </Card>
  );
};

export default AlmostFinished;
