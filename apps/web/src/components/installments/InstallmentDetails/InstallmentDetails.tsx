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
  type ApiError,
} from '../../../api/client';

import EmptyState from '../../common/EmptyState/EmptyState';
import ConfirmDeleteModal from './ConfirmDeleteModal';
import InstallmentSummary from './InstallmentSummary';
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

    if (!installment) {
      // An unknown or impossible id; anything else is a failed request.
      const status = (error as ApiError | undefined)?.status;
      const texts =
        status === 404 || status === 400
          ? 'components.installments.details.notFound'
          : 'components.emptyState.default';
      return (
        <EmptyState
          title={t(`${texts}.title`)}
          description={t(`${texts}.description`)}
        />
      );
    }

    return (
      <>
        <InstallmentSummary installment={installment} />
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
          size={48}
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
            >
              {t('buttons.installment.edit.label')}
            </Button>
            <Button
              variant='light'
              color='danger'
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
        title={installment?.title ?? ''}
        onClose={() => setDeleteModalOpened(false)}
        onConfirm={handleDelete}
        confirmLoading={deleteLoading}
      />
    </Stack>
  );
};

export default InstallmentDetails;
