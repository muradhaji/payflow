import { useState } from 'react';

import { useParams, Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { ActionIcon, Button, Group, Skeleton, Stack } from '@mantine/core';
import { IconCheck, IconChevronLeft, IconX } from '@tabler/icons-react';
import { showNotification } from '@mantine/notifications';

import { skipToken } from '@reduxjs/toolkit/query';

import {
  useDeleteInstallmentMutation,
  useGetInstallmentQuery,
} from '../../../api/client';

import ConfirmDeleteModal from '../../common/ConfirmDeleteModal/ConfirmDeleteModal';
import InstallmentNotFound from '../InstallmentNotFound';
import InstallmentSummary from './InstallmentSummary';
import LabelsCard from './LabelsCard';
import PaymentsCard from './PaymentsCard';

import classes from './InstallmentDetails.module.css';

const BACK = '/payments/all';

const InstallmentDetails = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const [deleteModalOpened, setDeleteModalOpened] = useState(false);

  const {
    data: installment,
    isLoading,
    error,
  } = useGetInstallmentQuery(id ?? skipToken);
  const [deleteInstallment, { isLoading: deleteLoading }] =
    useDeleteInstallmentMutation();

  const handleDelete = async () => {
    if (!installment) return;

    const result = await deleteInstallment(installment._id);

    if ('data' in result) {
      showNotification({
        message: t('notifications.api.installment.delete.success'),
        color: 'var(--pf-accent)',
        icon: <IconCheck />,
      });
      setDeleteModalOpened(false);
      navigate(BACK);
    } else {
      showNotification({
        message: t('notifications.api.installment.delete.error'),
        color: 'danger',
        icon: <IconX />,
      });
    }
  };

  const renderContent = () => {
    if (isLoading) return <Skeleton h={420} radius='xl' />;

    if (!installment) return <InstallmentNotFound error={error} />;

    return (
      <>
        <InstallmentSummary installment={installment} />
        <LabelsCard installment={installment} />
        <div className={classes.lists}>
          <PaymentsCard
            title={t('components.paymentsCard.unpaid.cardTitle')}
            emptyText={t('components.paymentsCard.unpaid.empty.title')}
            installment={installment}
            paid={false}
          />
          <PaymentsCard
            title={t('components.paymentsCard.paid.cardTitle')}
            emptyText={t('components.paymentsCard.paid.empty.title')}
            installment={installment}
            paid
          />
        </div>
      </>
    );
  };

  return (
    <Stack gap='md'>
      <Group justify='space-between' gap='xs'>
        <ActionIcon
          component={Link}
          to={BACK}
          variant='soft'
          size='sm'
          aria-label={t('components.installments.details.back')}
        >
          <IconChevronLeft size={22} />
        </ActionIcon>

        {installment && (
          <Group gap={8}>
            <Button
              component={Link}
              to={`/payments/edit/${installment._id}`}
              variant='soft'
              size='sm'
            >
              {t('buttons.installment.edit.label')}
            </Button>
            <Button
              variant='light'
              color='danger'
              size='sm'
              onClick={() => setDeleteModalOpened(true)}
            >
              {t('buttons.installment.delete.label')}
            </Button>
          </Group>
        )}
      </Group>

      {renderContent()}

      <ConfirmDeleteModal
        opened={deleteModalOpened}
        title={t('modals.installment.delete.title', {
          title: installment?.title ?? '',
        })}
        message={t('modals.installment.delete.message')}
        onClose={() => setDeleteModalOpened(false)}
        onConfirm={handleDelete}
        confirmLoading={deleteLoading}
      />
    </Stack>
  );
};

export default InstallmentDetails;
