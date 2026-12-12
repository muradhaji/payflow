import { Card, Group, Text } from '@mantine/core';

import Amount from '../../common/Amount/Amount';
import {
  FILTER_COLORS,
  type FilterType,
} from '../../../constants/filterColors';

interface FilterHeaderProps {
  title: string;
  amount: number;
  type: FilterType;
}

const FilterHeader = ({ title, amount, type }: FilterHeaderProps) => {
  const color = FILTER_COLORS[type];

  return (
    <Card mb='md' px='md' py='sm'>
      <Group justify='space-between' gap='4px 16px' wrap='wrap'>
        <Text size='lg' fw={700} tt='uppercase'>
          {title}
        </Text>
        <Text size='lg' fw={700} c={color}>
          <Amount value={amount} />
        </Text>
      </Group>
    </Card>
  );
};

export default FilterHeader;
