import { useMemo, useState } from 'react';
import dayjs from 'dayjs';

import { useParams, Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import {
  Button,
  Card,
  Grid,
  Group,
  Skeleton,
  Stack,
  Text,
} from '@mantine/core';

import { IconCheck, IconEdit, IconTrash, IconX } from '@tabler/icons-react';
import { showNotification } from '@mantine/notifications';

import { skipToken } from '@reduxjs/toolkit/query';

import {
  useDeleteInstallmentMutation,
  useGetInstallmentQuery,
} from '../../../api/client';

import PageHeader from '../../common/PageHeader/PageHeader';
import EmptyState from '../../common/EmptyState/EmptyState';
import InstallmentCard from '../InstallmentCard/InstallmentCard';
import PaymentsCard from './PaymentsCard';
import ConfirmDeleteModal from './ConfirmDeleteModal';

import utilStyles from '../../../styles/utils.module.css';

const InstallmentDetails = () => {
  const navigate = useNavigate();

  const [deleteModalOpened, setDeleteModalOpened] = useState(false);

  const { id } = useParams<{ id: string }>();
  const { t } = useTranslation();

  const { data: selectedInstallment, isLoading: getByIdLoading } =
    useGetInstallmentQuery(id ?? skipToken);
  const [deleteInstallment, { isLoading: deleteLoading }] =
    useDeleteInstallmentMutation();

  const dateFields = useMemo(
    () => [
      {
        label: t('components.installments.details.label.startDate'),
        date: selectedInstallment?.startDate,
        format: 'DD MMM YYYY',
      },
      {
        label: t('components.installments.details.label.createdAt'),
        date: selectedInstallment?.createdAt,
        format: 'HH:mm, DD MMM YYYY',
      },
      {
        label: t('components.installments.details.label.updatedAt'),
        date: selectedInstallment?.updatedAt,
        format: 'HH:mm, DD MMM YYYY',
      },
    ],
    [selectedInstallment, t]
  );

  const handleDelete = async () => {
    if (!selectedInstallment) return;

    const result = await deleteInstallment(selectedInstallment._id);

    if ('data' in result) {
      showNotification({
        message: t('notifications.api.installment.delete.success'),
        color: 'var(--pf-accent)',
        icon: <IconCheck />,
      });
      setDeleteModalOpened(false);
      navigate('/payments/all');
    } else {
      showNotification({
        message: t('notifications.api.installment.delete.error'),
        color: 'danger',
        icon: <IconX />,
      });
    }
  };

  return (
    <>
      <PageHeader
        title={t('components.installments.details.pageTitle')}
        breadcrumbs={[
          { label: t('breadcrumbs.payments'), to: '/payments/all' },
          {
            label: t('breadcrumbs.details'),
            to: `/installments/details/${id}`,
            active: true,
          },
        ]}
        actions={
          <>
            <Button
              component={Link}
              to={`/payments/edit/${id}`}
              variant='soft'
              leftSection={<IconEdit size={16} />}
            >
              {t('buttons.installment.edit.label')}
            </Button>
            <Button
              variant='light'
              color='danger'
              onClick={() => setDeleteModalOpened(true)}
              leftSection={<IconTrash size={16} />}
            >
              {t('buttons.installment.delete.label')}
            </Button>
          </>
        }
      />

      <ConfirmDeleteModal
        opened={deleteModalOpened}
        onClose={() => setDeleteModalOpened(false)}
        onConfirm={handleDelete}
        confirmLoading={deleteLoading}
      />

      <Skeleton visible={getByIdLoading}>
        {selectedInstallment ? (
          <Grid gutter='md'>
            <Grid.Col span={{ base: 12, xs: 6, md: 4 }}>
              <Stack gap='md'>
                <InstallmentCard installment={selectedInstallment} />

                <Card p='lg'>
                  {dateFields.map(({ label, date }) => (
                    <Group justify='space-between' key={label}>
                      <Text c='dimmed'>{label}:</Text>
                      <Text fw={500} className={utilStyles.capitalize}>
                        {dayjs(date).format(
                          label ===
                            t('components.installments.details.label.startDate')
                            ? 'DD MMM YYYY'
                            : 'HH:mm, DD MMM YYYY'
                        )}
                      </Text>
                    </Group>
                  ))}
                </Card>
              </Stack>
            </Grid.Col>

            <Grid.Col span={{ base: 12, xs: 6, md: 8 }}>
              <Stack gap='md'>
                <PaymentsCard
                  title={t('components.paymentsCard.paid.cardTitle')}
                  emptyText={t('components.paymentsCard.paid.empty.title')}
                  installment={selectedInstallment}
                  paid
                />
                <PaymentsCard
                  title={t('components.paymentsCard.unpaid.cardTitle')}
                  emptyText={t('components.paymentsCard.unpaid.empty.title')}
                  installment={selectedInstallment}
                  paid={false}
                />
              </Stack>
            </Grid.Col>
          </Grid>
        ) : (
          <EmptyState
            title={t('components.emptyState.default.title')}
            description={t('components.emptyState.default.description')}
          />
        )}
      </Skeleton>
    </>
  );
};

export default InstallmentDetails;
