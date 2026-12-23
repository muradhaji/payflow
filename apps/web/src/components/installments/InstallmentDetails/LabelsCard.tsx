import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Card, Title } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { IconX } from '@tabler/icons-react';

import type { Installment } from '@payflow/schemas';

import {
  apiClient,
  useGetInstallmentQuery,
  useUpdateInstallmentMutation,
  type ApiError,
} from '../../../api/client';
import { useAppDispatch } from '../../../app/hooks';
import { apiErrorMessage } from '../../../utils/apiError';

import LabelPicker from '../../labels/LabelPicker';

/** The installment's labels; every change is saved at once (spec 021). */
const LabelsCard = ({ installment }: { installment: Installment }) => {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const { isFetching, refetch } = useGetInstallmentQuery(installment._id);
  const [updateInstallment, { isLoading }] = useUpdateInstallmentMutation();
  // What is being saved, shown before the answer arrives.
  const [pending, setPending] = useState<string[] | null>(null);

  const save = async (labels: string[]) => {
    const { _id, title, amount, startDate, monthCount, monthlyPayments } =
      installment;

    setPending(labels);
    const result = await updateInstallment({
      id: _id,
      body: { title, amount, startDate, monthCount, monthlyPayments, labels },
      version: installment.__v,
    });

    if (result.data) {
      const saved = result.data;
      // The next change needs the new version, before the reload brings it.
      dispatch(
        apiClient.util.updateQueryData('getInstallment', _id, () => saved)
      );
    } else {
      // It may have been changed elsewhere: show what is stored now.
      refetch();
      showNotification({
        message: apiErrorMessage(
          t,
          (result.error as ApiError).code,
          t('notifications.api.installment.edit.error')
        ),
        color: 'danger',
        icon: <IconX />,
      });
    }
    setPending(null);
  };

  return (
    <Card component='section' px={24} py={18}>
      <LabelPicker
        heading={
          <Title order={2} fz={20} mr={8}>
            {t('components.labels.title')}
          </Title>
        }
        emptyText={t('components.labels.picker.none')}
        value={pending ?? installment.labels}
        onChange={save}
        // One change at a time: each needs the version of the one before.
        disabled={isLoading || isFetching}
      />
    </Card>
  );
};

export default LabelsCard;
