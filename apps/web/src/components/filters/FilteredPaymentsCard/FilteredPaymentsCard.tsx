import { useTranslation } from 'react-i18next';

import { Link } from 'react-router-dom';
import { IconDots } from '@tabler/icons-react';
import { Card, Group, Text, ActionIcon, Tooltip, Badge } from '@mantine/core';

import FilteredPaymentsTable from '../FilteredPaymentsTable/FilteredPaymentsTable';

import utilStyles from '../../../styles/utils.module.css';
import type { IPaymentUpdate } from '../../../types/installment';

import {
  FILTER_COLORS,
  type FilterType,
} from '../../../constants/filterColors';
import type { Installment } from '@payflow/schemas';
import { sumAmounts } from '@payflow/schemas';

interface FilteredPaymentsCardProps extends Installment {
  isSelected: (paymentId: string) => boolean;
  togglePayment: (payment: IPaymentUpdate) => void;
  toggleAllPayments: (installmentId: string) => void;
  type: FilterType;
}

const FilteredPaymentsCard = ({
  _id: installmentId,
  title,
  monthlyPayments,
  isSelected,
  togglePayment,
  toggleAllPayments,
  type,
}: FilteredPaymentsCardProps) => {
  const { t } = useTranslation();
  const color = FILTER_COLORS[type];

  const handleToggleAll = (): void => {
    toggleAllPayments(installmentId);
  };

  return (
    <Card padding='md'>
      <Group justify='space-between' align='center' wrap='nowrap' mb='md'>
        <Text fw={600} size='lg'>
          {title}
        </Text>
        <Group
          align='center'
          gap='xs'
          wrap='nowrap'
          className={utilStyles.noShrink}
        >
          <Badge size='lg' variant='light' color={color}>
            {sumAmounts(monthlyPayments.map((p) => p.amount))} ₼
          </Badge>
          <Tooltip label={t('tooltips.details')}>
            <ActionIcon
              component={Link}
              to={`/payments/details/${installmentId}`}
              variant='subtle'
              color='gray'
              size='md'
            >
              <IconDots size={20} />
            </ActionIcon>
          </Tooltip>
        </Group>
      </Group>

      <FilteredPaymentsTable
        payments={monthlyPayments}
        isSelected={isSelected}
        onToggle={(paymentId, paymentAmount) => {
          togglePayment({
            installmentId,
            paymentId,
            paymentAmount,
          });
        }}
        onToggleAll={handleToggleAll}
      />
    </Card>
  );
};

export default FilteredPaymentsCard;
