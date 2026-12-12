import { Button, Group } from '@mantine/core';
import { IconCheck, IconX } from '@tabler/icons-react';
import { hideNotification, showNotification } from '@mantine/notifications';
import { useTranslation } from 'react-i18next';

import { useSetPaymentsPaidMutation, type ApiError } from '../api/client';
import { apiErrorMessage } from '../utils/apiError';
import type { IPaymentUpdate } from '../types/installment';

const UNDO_MS = 10_000;

// Marks the selected payments paid or unpaid and shows the result. Either way
// the installments refetch, so the page clears its selection afterwards (a
// failed request may have named payments that are gone).
//
// Marking as paid can be undone from its message (spec 013). Marking as
// unpaid can't: paying again would set today as the paid date, not the
// original one.
export const useSetPaymentsPaid = () => {
  const { t } = useTranslation();
  const [setPaymentsPaid, { isLoading }] = useSetPaymentsPaidMutation();

  const send = async (
    payments: IPaymentUpdate[],
    paid: boolean
  ): Promise<boolean> => {
    try {
      await setPaymentsPaid({
        paid,
        payments: payments.map(({ installmentId, paymentId }) => ({
          installmentId,
          paymentId,
        })),
      }).unwrap();
      return true;
    } catch (err) {
      showNotification({
        message: apiErrorMessage(
          t,
          (err as ApiError).code,
          t(`notifications.api.${paid ? 'markPaid' : 'markUnpaid'}.error`)
        ),
        color: 'danger',
        icon: <IconX />,
      });
      console.error(err);
      return false;
    }
  };

  const undo = async (payments: IPaymentUpdate[]) => {
    if (await send(payments, false)) {
      showNotification({
        message: t('notifications.api.undo.success'),
        color: 'var(--pf-accent)',
        icon: <IconCheck />,
      });
    }
  };

  const submit = async (payments: IPaymentUpdate[], paid: boolean) => {
    if (!(await send(payments, paid))) return;

    const text = t(
      `notifications.api.${paid ? 'markPaid' : 'markUnpaid'}.success`,
      { count: payments.length }
    );

    const id = showNotification({
      message: paid ? (
        <Group justify='space-between' wrap='nowrap' gap='sm'>
          {text}
          <Button
            variant='soft'
            size='compact-md'
            mih={44}
            px='md'
            flex='none'
            onClick={() => {
              hideNotification(id);
              undo(payments);
            }}
          >
            {t('notifications.api.undo.label')}
          </Button>
        </Group>
      ) : (
        text
      ),
      autoClose: paid ? UNDO_MS : undefined,
      color: 'var(--pf-accent)',
      icon: <IconCheck />,
    });
  };

  return { submit, isLoading };
};
