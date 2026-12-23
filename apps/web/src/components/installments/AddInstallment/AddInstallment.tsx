import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import dayjs from 'dayjs';

import { showNotification } from '@mantine/notifications';
import { IconCheck, IconX } from '@tabler/icons-react';

import { buildSchedule, installmentSchema } from '@payflow/schemas';

import {
  useCreateInstallmentMutation,
  type ApiError,
} from '../../../api/client';
import { DATE_FORMATS } from '../../../constants/format';
import { useSplitCurrency } from '../../../hooks/useCurrency';
import type { InstallmentFormValues } from '../../../types/installment';
import { apiErrorMessage } from '../../../utils/apiError';

import InstallmentForm, {
  type ScheduleInput,
} from '../InstallmentForm/InstallmentForm';

const resolver = zodResolver(installmentSchema);

const AddInstallment = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const splitCurrency = useSplitCurrency();
  const [createInstallment, { isLoading }] = useCreateInstallmentMutation();

  const buildPayments = useCallback(
    ({ amount, monthCount, startDate }: ScheduleInput) =>
      buildSchedule(amount, monthCount, startDate, splitCurrency),
    [splitCurrency]
  );

  const handleSave = async (values: InstallmentFormValues) => {
    const result = await createInstallment(values);

    if (result.data) {
      showNotification({
        message: t('notifications.api.installment.add.success'),
        color: 'var(--pf-accent)',
        icon: <IconCheck />,
      });
      navigate(`/payments/details/${result.data._id}`);
      return;
    }

    showNotification({
      message: apiErrorMessage(
        t,
        (result.error as ApiError).code,
        t('notifications.api.installment.add.error')
      ),
      color: 'danger',
      icon: <IconX />,
    });
    console.error(result.error);
  };

  return (
    <InstallmentForm
      title={t('components.installments.add.pageTitle')}
      defaultValues={{
        title: '',
        labels: [],
        startDate: dayjs()
          .add(1, 'month')
          .startOf('month')
          .format(DATE_FORMATS.VALUE),
        monthCount: 1,
        monthlyPayments: [],
      }}
      resolver={resolver}
      buildPayments={buildPayments}
      onSave={handleSave}
      saving={isLoading}
      cancelTo='/payments/all'
    />
  );
};

export default AddInstallment;
