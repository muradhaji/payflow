import { useEffect } from 'react';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { useTranslation } from 'react-i18next';

import { Button, Group, Modal, PasswordInput, Text } from '@mantine/core';

import { deleteAccountSchema, type DeleteAccountInput } from '@payflow/schemas';

interface DeleteUserModalProps {
  opened: boolean;
  onClose: () => void;
  onConfirm: (data: DeleteAccountInput) => Promise<void>;
  confirmLoading: boolean;
}

const DeleteUserModal = ({
  opened,
  onClose,
  onConfirm,
  confirmLoading,
}: DeleteUserModalProps) => {
  const { t } = useTranslation();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<DeleteAccountInput>({
    resolver: zodResolver(deleteAccountSchema),
    defaultValues: {
      password: '',
    },
  });

  useEffect(() => {
    if (!opened) {
      reset();
    }
  }, [opened, reset]);

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      closeButtonProps={{ 'aria-label': t('accountMenu.close') }}
      title={
        <Text fw={700} size='xl'>
          {t('modals.auth.delete.title')}
        </Text>
      }
      centered
    >
      <Text c='dimmed' mb='md'>
        {t('modals.auth.delete.message')}
      </Text>
      <form onSubmit={handleSubmit(onConfirm)} noValidate>
        <PasswordInput
          {...register('password')}
          autoComplete='current-password'
          size='md'
          mb='md'
          label={t('forms.login.fields.password.label')}
          labelProps={{ fw: 600, pb: 8 }}
          placeholder={t('forms.login.fields.password.placeholder')}
          disabled={confirmLoading}
          error={
            errors.password?.message &&
            t(`forms.login.errors.form.${errors.password.message}`)
          }
        />

        <Group grow gap='xs'>
          <Button variant='soft' onClick={onClose} disabled={confirmLoading}>
            {t('modals.auth.delete.cancel')}
          </Button>
          <Button type='submit' color='danger' loading={confirmLoading}>
            {t('modals.auth.delete.confirm')}
          </Button>
        </Group>
      </form>
    </Modal>
  );
};

export default DeleteUserModal;
