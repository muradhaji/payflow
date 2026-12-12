import { Card, Flex, LoadingOverlay, Text, Title } from '@mantine/core';

import type { Installment } from '@payflow/schemas';

import PaymentRows from '../../common/PaymentRows/PaymentRows';
import {
  SelectAllButton,
  SetPaidButton,
} from '../../common/SelectionActions/SelectionActions';
import { useSelectedPayments } from '../../../hooks/useSelectedPayments';
import { useSetPaymentsPaid } from '../../../hooks/useSetPaymentsPaid';

import utilStyles from '../../../styles/utils.module.css';

interface PaymentsCardProps {
  title: string;
  emptyText: string;
  installment: Installment;
  /** Which payments the card lists; its button sets the other state. */
  paid: boolean;
}

const PaymentsCard = ({
  title,
  emptyText,
  installment,
  paid,
}: PaymentsCardProps) => {
  const { submit, isLoading } = useSetPaymentsPaid();

  const payments = installment.monthlyPayments.filter((p) => p.paid === paid);

  const {
    isSelected,
    isAllSelected,
    selectedPayments,
    selectedPaymentsAmount,
    togglePayment,
    toggleAll,
    clearAll,
  } = useSelectedPayments({
    installments: [{ ...installment, monthlyPayments: payments }],
  });

  const handleSubmit = async () => {
    await submit(selectedPayments, !paid);
    clearAll();
  };

  return (
    <Card p={18}>
      <Flex
        justify='space-between'
        align='center'
        wrap='wrap'
        gap='xs'
        pl={8}
        pb='xs'
      >
        <Title order={2}>{title}</Title>
        <Flex gap={6} wrap='wrap'>
          {payments.length > 1 && (
            <SelectAllButton
              isAllSelected={isAllSelected}
              onToggleAll={toggleAll}
            />
          )}
          <SetPaidButton
            markPaid={!paid}
            amount={selectedPaymentsAmount}
            loading={isLoading}
            onClick={handleSubmit}
          />
        </Flex>
      </Flex>

      {payments.length > 0 ? (
        <div style={{ position: 'relative' }}>
          <LoadingOverlay
            visible={isLoading}
            loaderProps={{ children: <></> }}
            className={utilStyles.radiusMd}
          />
          <PaymentRows
            payments={payments}
            isSelected={isSelected}
            onToggle={(payment) =>
              togglePayment({
                installmentId: installment._id,
                paymentId: payment._id,
                paymentAmount: payment.amount,
              })
            }
          />
        </div>
      ) : (
        <Text c='dimmed' px={8} py='sm'>
          {emptyText}
        </Text>
      )}
    </Card>
  );
};

export default PaymentsCard;
