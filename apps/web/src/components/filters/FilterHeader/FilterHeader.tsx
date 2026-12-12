import { Card, Group, Text } from '@mantine/core';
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
      <Group justify='space-between' gap='md' wrap='wrap'>
        <Text size='lg' fw={700} tt='uppercase'>
          {title}
        </Text>
        <Text size='md' fw={700} c={color}>
          {amount}₼
        </Text>
      </Group>
    </Card>
  );
};

export default FilterHeader;
