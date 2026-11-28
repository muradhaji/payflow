import { useMemo } from 'react';
import type { Installment, MonthlyPayment } from '@payflow/schemas';

type PaymentFilterFn = (payment: MonthlyPayment) => boolean;

export const useFilteredInstallments = (
  installments: Installment[],
  filterFn: PaymentFilterFn
): Installment[] => {
  return useMemo(() => {
    return installments
      .map((installment) => {
        const filteredPayments = installment.monthlyPayments.filter(filterFn);

        if (filteredPayments.length === 0) return null;

        return {
          ...installment,
          monthlyPayments: filteredPayments,
        };
      })
      .filter(Boolean) as Installment[];
  }, [installments, filterFn]);
};
