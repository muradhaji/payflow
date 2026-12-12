import { Button, Group, Modal, Text } from '@mantine/core';
import { useTranslation } from 'react-i18next';

import type { Currency } from '@payflow/schemas';

import { useFormatAmount } from '../../../utils/formatAmount';

interface CurrencyModalProps {
  opened: boolean;
  currency: Currency;
  /** One of the user's own totals, to show what will change. */
  example: number;
  loading: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

/** Says that only the sign changes, before it does (spec 012). */
const CurrencyModal = ({
  opened,
  currency,
  example,
  loading,
  onClose,
  onConfirm,
}: CurrencyModalProps) => {
  const { t } = useTranslation();
  const formatAmount = useFormatAmount();

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      closeButtonProps={{ 'aria-label': t('accountMenu.close') }}
      title={
        <Text fw={700} size='xl'>
          {t('modals.currency.title', { currency })}
        </Text>
      }
      centered
    >
      <Text c='dimmed' mb='md'>
        {t('modals.currency.message', {
          from: formatAmount(example),
          to: formatAmount(example, currency),
        })}
      </Text>

      <Group grow gap='xs'>
        <Button variant='soft' onClick={onClose} disabled={loading}>
          {t('modals.currency.cancel')}
        </Button>
        <Button onClick={onConfirm} loading={loading}>
          {t('modals.currency.confirm')}
        </Button>
      </Group>
    </Modal>
  );
};

export default CurrencyModal;
