import { useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { skipToken } from '@reduxjs/toolkit/query';
import { useTranslation } from 'react-i18next';

import { Skeleton } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { IconCheck, IconX } from '@tabler/icons-react';

import {
  ERROR_MESSAGES,
  fieldsValid,
  installmentSchema,
  rebuildSchedule,
  type Installment,
} from '@payflow/schemas';

import {
  useGetInstallmentQuery,
  useUpdateInstallmentMutation,
  type ApiError,
} from '../../../api/client';
import { useSplitCurrency } from '../../../hooks/useCurrency';
import type { InstallmentFormValues } from '../../../types/installment';
import { apiErrorMessage } from '../../../utils/apiError';

import InstallmentForm, {
  type ScheduleInput,
} from '../InstallmentForm/InstallmentForm';
import InstallmentNotFound from '../InstallmentNotFound';

// Edit only: payments already paid stay, so the month count cannot go below
// their number. The API does not check this (payment state is spec 005).
// Runs even when the payment count or total is wrong, so both errors show.
const resolver = zodResolver(
  installmentSchema.refine(
    ({ monthCount, monthlyPayments }) =>
      monthCount >= monthlyPayments.filter((payment) => payment?.paid).length,
    {
      message: ERROR_MESSAGES.INSTALLMENT.MONTH_COUNT_MIN,
      path: ['monthCount'],
      when: (payload) =>
        Array.isArray(
          (payload.value as { monthlyPayments?: unknown })?.monthlyPayments
        ) && fieldsValid('monthCount')(payload),
    }
  )
);

const EditForm = ({ installment }: { installment: Installment }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const splitCurrency = useSplitCurrency();
  const [updateInstallment, { isLoading }] = useUpdateInstallmentMutation();

  const details = `/payments/details/${installment._id}`;

  // Starts from the saved payments, which keep their ids also while a field
  // is briefly empty during typing. Payments are paid in order (spec 007), so
  // the paid ones are the first months and stay as they are.
  const buildPayments = useCallback(
    ({ amount, monthCount, startDate }: ScheduleInput) =>
      amount === installment.amount && monthCount === installment.monthCount
        ? installment.monthlyPayments
        : rebuildSchedule(
            amount,
            monthCount,
            startDate,
            installment.monthlyPayments,
            splitCurrency
          ),
    [installment, splitCurrency]
  );

  const handleSave = async (values: InstallmentFormValues) => {
    const result = await updateInstallment({
      id: installment._id,
      body: {
        ...values,
        // Unchanged: left out, so the API keeps the stored ones.
        labels:
          values.labels?.join() === installment.labels.join()
            ? undefined
            : values.labels,
      },
      version: installment.__v,
    });

    if ('data' in result) {
      showNotification({
        message: t('notifications.api.installment.edit.success'),
        color: 'var(--pf-accent)',
        icon: <IconCheck />,
      });
      navigate(details);
      return;
    }

    showNotification({
      message: apiErrorMessage(
        t,
        (result.error as ApiError).code,
        t('notifications.api.installment.edit.error')
      ),
      color: 'danger',
      icon: <IconX />,
    });
    console.error(result.error);
  };

  const { title, labels, amount, startDate, monthCount, monthlyPayments } =
    installment;

  return (
    <InstallmentForm
      title={t('components.installments.edit.pageTitle')}
      defaultValues={{
        title,
        labels,
        amount,
        startDate,
        monthCount,
        monthlyPayments,
      }}
      resolver={resolver}
      buildPayments={buildPayments}
      keepWhileIncomplete
      isEdit
      onSave={handleSave}
      saving={isLoading}
      cancelTo={details}
    />
  );
};

const EditInstallment = () => {
  const { id } = useParams<{ id: string }>();

  // Always loaded fresh: saving sends its version (spec 005).
  const {
    data: installment,
    isFetching,
    error,
  } = useGetInstallmentQuery(id ?? skipToken, {
    refetchOnMountOrArgChange: true,
  });

  if (isFetching) return <Skeleton h={420} radius='xl' />;
  if (!installment) return <InstallmentNotFound error={error} />;

  return <EditForm key={installment.__v} installment={installment} />;
};

export default EditInstallment;
