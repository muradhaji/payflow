import { Center, Flex, Paper, RingProgress, Stack, Text } from '@mantine/core';

import { type TablerIcon } from '@tabler/icons-react';

import { Link, type LinkProps } from 'react-router-dom';

type StatsRingProps = {
  label: string;
  stats: number;
  percentage: number;
  /** A CSS color: it also colors the icon. */
  color: string;
  Icon?: TablerIcon;
} & Pick<LinkProps, 'to'>;

const FilterCard = ({
  to,
  label,
  stats,
  percentage,
  color,
  Icon,
}: StatsRingProps) => {
  return (
    <Paper component={Link} to={to} p='md' bg='var(--pf-panel)'>
      <Flex align='center' gap='sm' wrap='nowrap'>
        <RingProgress
          size={80}
          roundCaps
          thickness={8}
          sections={[{ value: percentage, color }]}
          label={
            Icon ? (
              <Center>
                <Icon size={24} color={color} />
              </Center>
            ) : null
          }
        />

        <Stack gap={0}>
          <Text size='sm' fw={700}>
            {label}
          </Text>
          <Text fw={700} size='xl'>
            {stats} ₼
          </Text>
        </Stack>
      </Flex>
    </Paper>
  );
};

export default FilterCard;
