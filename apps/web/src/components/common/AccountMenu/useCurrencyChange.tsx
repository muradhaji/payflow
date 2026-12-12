import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useDisclosure } from '@mantine/hooks';
import { showNotification } from '@mantine/notifications';
import { IconCheck, IconX } from '@tabler/icons-react';

import { DEFAULT_CURRENCY, type Currency } from '@payflow/schemas';

import {
  useGetInstallmentsQuery,
  useUpdateMeMutation,
  type ApiError,
} from '../../../api/client';
import { useAuth } from '../../../hooks/useAuth';
import { apiErrorMessage } from '../../../utils/apiError';
import { useFormatAmount } from '../../../utils/formatAmount';

// Shown while the installments are not known (still loading, or failed).
const FALLBACK_EXAMPLE = 100;

// Changes the account's currency (spec 012). It asks first, unless nothing
// can be misread: no installments, or amounts that look the same after it.
export const useCurrencyChange = (onAsk: () => void) => {
  const { t } = useTranslation();
  const formatAmount = useFormatAmount();
  const { isAuthenticated } = useAuth();

  const { data: installments } = useGetInstallmentsQuery(undefined, {
    skip: !isAuthenticated,
  });
  const [updateMe, { isLoading }] = useUpdateMeMutation();

  const [opened, dialog] = useDisclosure(false);
  const [next, setNext] = useState<Currency>(DEFAULT_CURRENCY);

  const example = installments ? installments[0]?.amount : FALLBACK_EXAMPLE;

  const save = async (currency: Currency) => {
    const result = await updateMe({ currency });

    if (result.error) {
      showNotification({
        message: apiErrorMessage(
          t,
          (result.error as ApiError).code,
          t('notifications.api.currency.error')
        ),
        color: 'danger',
        icon: <IconX />,
      });
    } else {
      showNotification({
        message: t('notifications.api.currency.success', { currency }),
        color: 'var(--pf-accent)',
        icon: <IconCheck />,
      });
    }
    dialog.close();
  };

  const choose = (currency: Currency) => {
    if (
      example === undefined ||
      formatAmount(example) === formatAmount(example, currency)
    ) {
      save(currency);
      return;
    }
    setNext(currency);
    onAsk();
    dialog.open();
  };

  return {
    choose,
    isLoading,
    modalProps: {
      opened,
      currency: next,
      example: example ?? FALLBACK_EXAMPLE,
      loading: isLoading,
      onClose: dialog.close,
      onConfirm: () => save(next),
    },
  };
};
