import { Button, Tooltip } from '@mantine/core';
import { useTranslation } from 'react-i18next';

import { useFormatAmount } from '../../../utils/formatAmount';

interface SelectAllButtonProps {
  isAllSelected: boolean;
  onToggleAll: () => void;
}

export const SelectAllButton = ({
  isAllSelected,
  onToggleAll,
}: SelectAllButtonProps) => {
  const { t } = useTranslation();

  return (
    <Tooltip label={t('buttons.selectAll.tooltip')}>
      <Button
        px='md'
        variant='soft'
        onClick={onToggleAll}
        aria-pressed={isAllSelected}
      >
        {t('buttons.selectAll.label')}
      </Button>
    </Tooltip>
  );
};

interface SetPaidButtonProps {
  /** The paid state the button sets: true for Mark as paid, false for Mark as unpaid. */
  markPaid: boolean;
  /** The sum of the selected payments; the button is disabled without one. */
  amount: number;
  loading: boolean;
  onClick: () => void;
}

export const SetPaidButton = ({
  markPaid,
  amount,
  loading,
  onClick,
}: SetPaidButtonProps) => {
  const { t } = useTranslation();
  const formatAmount = useFormatAmount();

  const texts = markPaid ? 'markPaid' : 'markUnpaid';
  const label = t(`buttons.${texts}.label`);

  return (
    <Tooltip label={t(`buttons.${texts}.tooltip`)}>
      <Button
        px='md'
        variant={markPaid ? 'strong' : 'filled'}
        color={markPaid ? undefined : 'danger'}
        onClick={onClick}
        disabled={!(amount > 0)}
        loading={loading}
      >
        {amount > 0 ? `${label} ${formatAmount(amount)}` : label}
      </Button>
    </Tooltip>
  );
};
