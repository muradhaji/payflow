import { useState, useMemo, useCallback } from 'react';
import type { IPaymentUpdate } from '../types/installment';
import type { Installment, MonthlyPayment } from '@payflow/schemas';
import { cancelRange, payRange, sumAmounts } from '@payflow/schemas';

interface UseSelectedPaymentsProps {
  installments: Installment[];
}

export const useSelectedPayments = ({
  installments,
}: UseSelectedPaymentsProps) => {
  const [selectedPayments, setSelectedPayments] = useState<IPaymentUpdate[]>(
    []
  );

  const allPayments = useMemo(
    () => installments.flatMap((i) => i.monthlyPayments),
    [installments]
  );

  const isSelected = useCallback(
    (paymentId: string) =>
      selectedPayments.some((p) => p.paymentId === paymentId),
    [selectedPayments]
  );

  const isAllSelected = useMemo(() => {
    if (allPayments.length === 0) return false;
    return allPayments.every((payment) =>
      selectedPayments.some(
        (selectedPayment) => selectedPayment.paymentId === payment._id
      )
    );
  }, [allPayments, selectedPayments]);

  const getUnselectedPayments = useCallback(
    (installmentId: string) => {
      const installment = installments.find((i) => i._id === installmentId);

      if (!installment) {
        return [];
      }

      const payments: MonthlyPayment[] = installment.monthlyPayments;

      return payments
        .filter((p) => !selectedPayments.some((sel) => sel.paymentId === p._id))
        .map((p) => ({
          installmentId,
          paymentId: p._id,
          paymentAmount: p.amount,
        }));
    },
    [installments, selectedPayments]
  );

  const selectedPaymentsAmount = useMemo(() => {
    return sumAmounts(selectedPayments.map((p) => p.paymentAmount));
  }, [selectedPayments]);

  // Payments are paid and cancelled in order (spec 007), among the months
  // this page lists. Ticking an unpaid month also selects the earlier unpaid
  // ones; ticking a paid month also selects the later paid ones. Unticking
  // also unticks the months that depend on it, so a selection is always a
  // range the API accepts.
  const togglePayment = useCallback(
    (payment: IPaymentUpdate) => {
      const listed =
        installments.find((i) => i._id === payment.installmentId)
          ?.monthlyPayments ?? [];
      const target = listed.find((p) => p._id === payment.paymentId);
      if (!target) return;

      setSelectedPayments((prev) => {
        const selected = prev.some((p) => p.paymentId === payment.paymentId);

        if (selected) {
          const dependsOnTarget = (p: IPaymentUpdate) => {
            if (p.installmentId !== payment.installmentId) return false;
            const date = listed.find((l) => l._id === p.paymentId)?.date;
            if (!date) return false;
            return target.paid ? date <= target.date : date >= target.date;
          };
          return prev.filter((p) => !dependsOnTarget(p));
        }

        const ids = target.paid
          ? cancelRange(listed, target._id)
          : payRange(listed, target._id);
        const toAdd = listed
          .filter(
            (p) =>
              ids.includes(p._id) &&
              !prev.some((sel) => sel.paymentId === p._id)
          )
          .map((p) => ({
            installmentId: payment.installmentId,
            paymentId: p._id,
            paymentAmount: p.amount,
          }));
        return [...prev, ...toAdd];
      });
    },
    [installments]
  );

  const toggleAll = useCallback(() => {
    setSelectedPayments((prev) => {
      if (isAllSelected) {
        return [];
      }

      const paymentsToAdd = installments.flatMap((installment) =>
        getUnselectedPayments(installment._id)
      );

      return [...prev, ...paymentsToAdd];
    });
  }, [installments, isAllSelected, getUnselectedPayments]);

  const togglePaymentsByInstallment = useCallback(
    (installmentId: string) => {
      setSelectedPayments((prev) => {
        const installment = installments.find((i) => i._id === installmentId);

        if (!installment) {
          return prev;
        }

        const allOfInstallmentSelected = installment.monthlyPayments.every(
          (payment) => prev.some((p) => p.paymentId === payment._id)
        );

        if (allOfInstallmentSelected) {
          return prev.filter((p) => p.installmentId !== installmentId);
        }

        const paymentsToAdd = getUnselectedPayments(installmentId);

        return [...prev, ...paymentsToAdd];
      });
    },
    [installments, getUnselectedPayments]
  );

  const clearAll = useCallback(() => {
    setSelectedPayments([]);
  }, []);

  return {
    selectedPayments,
    selectedPaymentsAmount,
    isSelected,
    isAllSelected,
    togglePayment,
    togglePaymentsByInstallment,
    toggleAll,
    clearAll,
  };
};
