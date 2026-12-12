import {
  Box,
  Card,
  Group,
  Progress,
  SimpleGrid,
  Stack,
  Text,
} from '@mantine/core';

import { useTranslation } from 'react-i18next';

import { calculatePercentageDecimal } from '../../../utils/math';

import Amount from '../../common/Amount/Amount';

import classes from './StatsCard.module.css';

type DebtStatsCardProps = {
  total: number;
  paid: number;
  remaining: number;
};

const StatsCard = ({ total, paid, remaining }: DebtStatsCardProps) => {
  const { t } = useTranslation();

  return (
    <Card p={{ base: 'lg', sm: 'xl' }}>
      <Stack gap='lg'>
        <Group gap='xs'>
          <Text fz='xl' fw={700}>
            {t('components.statsCard.totalLabel')}
          </Text>
          <Text fz='xl' fw={700}>
            <Amount value={total} />
          </Text>
        </Group>

        <Progress.Root size={24} classNames={{ label: classes.progressLabel }}>
          <Progress.Section value={paid} color='brand' key='paid'>
            {paid > 10 && (
              <Progress.Label>
                {calculatePercentageDecimal(paid, total)}%
              </Progress.Label>
            )}
          </Progress.Section>
          <Progress.Section
            value={remaining}
            color='var(--pf-track)'
            key='remaining'
          >
            {remaining > 10 && (
              <Progress.Label c='var(--pf-text)'>
                {calculatePercentageDecimal(remaining, total)}%
              </Progress.Label>
            )}
          </Progress.Section>
        </Progress.Root>

        <SimpleGrid cols={{ base: 1, xs: 2 }}>
          <Box
            key='paid'
            style={{
              borderBottomColor: 'var(--pf-accent)',
            }}
            className={classes.stat}
          >
            <Text fz='xs' c='dimmed' fw={700}>
              {t('components.statsCard.paid')}
            </Text>
            <Group justify='space-between' align='flex-end' gap={0}>
              <Text fw={700}>
                <Amount value={paid} />
              </Text>
              <Text c='brand' fw={700} size='sm' className={classes.statCount}>
                {calculatePercentageDecimal(paid, total)}%
              </Text>
            </Group>
          </Box>
          <Box
            key='remaining'
            style={{
              borderBottomColor: 'var(--pf-track)',
            }}
            className={classes.stat}
          >
            <Text fz='xs' c='dimmed' fw={700}>
              {t('components.statsCard.remaining')}
            </Text>

            <Group justify='space-between' align='flex-end' gap={0}>
              <Text fw={700}>
                <Amount value={remaining} />
              </Text>
              <Text c='dimmed' fw={700} size='sm' className={classes.statCount}>
                {calculatePercentageDecimal(remaining, total)}%
              </Text>
            </Group>
          </Box>
        </SimpleGrid>
      </Stack>
    </Card>
  );
};

export default StatsCard;
