import { Card, Center, Flex, RingProgress, Stack, Text } from '@mantine/core';

import { type TablerIcon } from '@tabler/icons-react';

import { Link, type LinkProps } from 'react-router-dom';

import Amount from '../../common/Amount/Amount';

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
    <Card component={Link} to={to} p='md'>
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
            <Amount value={stats} />
          </Text>
        </Stack>
      </Flex>
    </Card>
  );
};

export default FilterCard;
