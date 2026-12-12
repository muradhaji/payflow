import { useTranslation } from 'react-i18next';

import type { ApiError } from '../../api/client';

import EmptyState from '../common/EmptyState/EmptyState';

/** For an address without an installment, or a request that failed. */
const InstallmentNotFound = ({ error }: { error: unknown }) => {
  const { t } = useTranslation();

  // An unknown or an impossible id; anything else is a failed request.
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
};

export default InstallmentNotFound;
