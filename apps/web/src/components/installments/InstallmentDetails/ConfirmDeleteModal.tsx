import { Button, Group, Modal, Text } from '@mantine/core';
import { useTranslation } from 'react-i18next';

interface ConfirmDeleteModalProps {
  opened: boolean;
  /** The installment's title. */
  title: string;
  onClose: () => void;
  onConfirm: () => void;
  confirmLoading: boolean;
}

const ConfirmDeleteModal = ({
  opened,
  title,
  onClose,
  onConfirm,
  confirmLoading,
}: ConfirmDeleteModalProps) => {
  const { t } = useTranslation();

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      closeButtonProps={{ 'aria-label': t('accountMenu.close') }}
      title={
        <Text fw={700} size='xl' style={{ overflowWrap: 'anywhere' }}>
          {t('modals.installment.delete.title', { title })}
        </Text>
      }
      centered
    >
      <Text c='dimmed' mb='md'>
        {t('modals.installment.delete.message')}
      </Text>

      <Group grow gap='xs'>
        <Button variant='soft' onClick={onClose} disabled={confirmLoading}>
          {t('modals.installment.delete.cancel')}
        </Button>
        <Button color='danger' onClick={onConfirm} loading={confirmLoading}>
          {t('modals.installment.delete.confirm')}
        </Button>
      </Group>
    </Modal>
  );
};

export default ConfirmDeleteModal;
