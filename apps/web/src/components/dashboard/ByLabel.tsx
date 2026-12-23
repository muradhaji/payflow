import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { Button, Card, Skeleton, Text, Title } from '@mantine/core';

import { sumAmounts, type Installment } from '@payflow/schemas';

import { useGetLabelsQuery } from '../../api/client';

import Amount from '../common/Amount/Amount';
import LabelChip from '../common/Label/LabelChip';
import { labelStyle } from '../common/Label/labelStyle';
import { labelPath, NO_LABEL } from '../payments/useLabelFilter';

import classes from './ByLabel.module.css';

/**
 * What is left to pay per label (spec 021). An installment with two labels
 * counts under both, so the amounts can add up to more than the total.
 */
const ByLabel = ({ installments }: { installments: Installment[] }) => {
  const { t } = useTranslation();
  const { data, isLoading } = useGetLabelsQuery();

  // While the labels load, nameless ones keep the place of the block.
  const labels = isLoading
    ? [...new Set(installments.flatMap((i) => i.labels))].map((_id) => ({
        _id,
        name: '\u00a0',
        color: '#6B7886',
      }))
    : (data ?? []);

  const used = labels
    .map((label) => ({
      id: label._id,
      label,
      own: installments.filter((i) => i.labels.includes(label._id)),
    }))
    .filter(({ own }) => own.length > 0);
  if (used.length === 0) return null;

  const unlabelled = installments.filter(
    (i) => !labels.some(({ _id }) => i.labels.includes(_id))
  );
  const groups = [
    ...used,
    ...(unlabelled.length > 0
      ? [{ id: NO_LABEL, label: null, own: unlabelled }]
      : []),
  ].map((group) => {
    const payments = group.own.flatMap((i) => i.monthlyPayments);
    const sum = (list: typeof payments) =>
      sumAmounts(list.map((p) => p.amount));
    return {
      ...group,
      left: sum(payments.filter((p) => !p.paid)),
      percent: Math.round(
        (sum(payments.filter((p) => p.paid)) / sum(payments)) * 100
      ),
    };
  });

  return (
    <Card component='section' p={{ base: 'lg', sm: 'xl' }}>
      <div className={classes.header}>
        <Title order={2}>{t('components.dashboard.byLabel.title')}</Title>
        <Button component={Link} to='/labels' variant='soft' size='sm'>
          {t('components.labels.manage')}
        </Button>
      </div>
      <Text size='sm' c='dimmed' mt={4} mb='md'>
        {t('components.dashboard.byLabel.description')}
      </Text>

      <div className={classes.groups} inert={isLoading}>
        {groups.map(({ id, label, own, left, percent }) => (
          <Skeleton key={id} visible={isLoading} radius={20}>
            <Link
              to={labelPath(id)}
              className={classes.group}
              style={label ? labelStyle(label.color) : undefined}
              data-label={label ? true : undefined}
            >
              {label ? (
                <LabelChip name={label.name} color={label.color} />
              ) : (
                <span className={classes.noLabel}>
                  {t('components.labels.noLabel')}
                </span>
              )}
              <strong className={classes.amount}>
                <Amount value={left} />
              </strong>
              <span className={classes.note}>
                {t('components.dashboard.byLabel.note', {
                  count: own.length,
                  percent,
                })}
              </span>
              <span aria-hidden className={classes.track}>
                <span
                  className={classes.bar}
                  style={{ width: `${percent}%` }}
                />
              </span>
            </Link>
          </Skeleton>
        ))}
      </div>
    </Card>
  );
};

export default ByLabel;
