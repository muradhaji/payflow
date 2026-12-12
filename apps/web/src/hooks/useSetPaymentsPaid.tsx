import { IconCheck, IconX } from '@tabler/icons-react';
import { showNotification } from '@mantine/notifications';
import { useTranslation } from 'react-i18next';

import { useSetPaymentsPaidMutation, type ApiError } from '../api/client';
import { apiErrorMessage } from '../utils/apiError';
import type { IPaymentUpdate } from '../types/installment';

// Marks the selected payments paid or unpaid and shows the
// result. Either way the installments refetch, so the page clears its
// selection afterwards (a failed request may have named payments that are gone).
export const useSetPaymentsPaid = () => {
  const { t } = useTranslation();
  const [setPaymentsPaid, { isLoading }] = useSetPaymentsPaidMutation();

  const submit = async (payments: IPaymentUpdate[], paid: boolean) => {
    const key = paid ? 'markPaid' : 'markUnpaid';

    try {
      await setPaymentsPaid({
        paid,
        payments: payments.map(({ installmentId, paymentId }) => ({
          installmentId,
          paymentId,
        })),
      }).unwrap();

      showNotification({
        message: t(`notifications.api.${key}.success`, {
          count: payments.length,
        }),
        color: 'var(--pf-accent)',
        icon: <IconCheck />,
      });
    } catch (err) {
      showNotification({
        message: apiErrorMessage(
          t,
          (err as ApiError).code,
          t(`notifications.api.${key}.error`)
        ),
        color: 'danger',
        icon: <IconX />,
      });
      console.error(err);
    }
  };

  return { submit, isLoading };
};
