import { useTranslation } from 'react-i18next';

import { LoadingOverlay, Text, UnstyledButton } from '@mantine/core';

import {
  sumAmounts,
  type Installment,
  type MonthlyPayment,
} from '@payflow/schemas';

import { useSelectedPayments } from '../../hooks/useSelectedPayments';
import { useSetPaymentsPaid } from '../../hooks/useSetPaymentsPaid';

import Amount from '../common/Amount/Amount';
import PaymentRows from '../common/PaymentRows/PaymentRows';
import {
  SelectAllButton,
  SetPaidButton,
} from '../common/SelectionActions/SelectionActions';
import BlockedNote from './BlockedNote';
import InstallmentPanel from './InstallmentPanel';

import classes from './Payments.module.css';
import utilStyles from '../../styles/utils.module.css';

/** An installment and those of its payments that the tab lists. */
export interface PaymentGroup {
  installment: Installment;
  payments: MonthlyPayment[];
  /** An earlier unpaid month: none of the listed ones can be paid before it. */
  blockedBy: MonthlyPayment | null;
}

interface PaymentsListProps {
  groups: PaymentGroup[];
  /** The paid state the button sets. */
  markPaid: boolean;
}

/**
 * The payments of a tab, to select and mark. Rendered with a key per tab,
 * month and filter, so the selection starts empty on each.
 */
const PaymentsList = ({ groups, markPaid }: PaymentsListProps) => {
  const { t } = useTranslation();
  const { submit, isLoading } = useSetPaymentsPaid();

  // Blocked payments can't be selected, also not with Select all.
  const open = groups.filter(({ blockedBy }) => !blockedBy);

  const {
    isSelected,
    isAllSelected,
    selectedPayments,
    selectedPaymentsAmount,
    togglePayment,
    togglePaymentsByInstallment,
    toggleAll,
    clearAll,
  } = useSelectedPayments({
    installments: open.map(({ installment, payments }) => ({
      ...installment,
      monthlyPayments: payments,
    })),
  });

  const handleSubmit = async () => {
    await submit(selectedPayments, markPaid);
    clearAll();
  };

  const total = sumAmounts(
    groups.flatMap(({ payments }) => payments.map((p) => p.amount))
  );

  return (
    <>
      <div className={classes.toolbar}>
        <Text size='lg' className={classes.total}>
          <Text span inherit c='dimmed'>
            {t('components.payments.total')}
          </Text>{' '}
          <Text span inherit fw={700}>
            <Amount value={total} />
          </Text>
        </Text>
        {open.length > 0 && (
          <SelectAllButton
            isAllSelected={isAllSelected}
            onToggleAll={toggleAll}
          />
        )}
        <SetPaidButton
          markPaid={markPaid}
          amount={selectedPaymentsAmount}
          loading={isLoading}
          onClick={handleSubmit}
        />
      </div>

      <div className={classes.cards}>
        <LoadingOverlay
          visible={isLoading}
          loaderProps={{ children: <></> }}
          className={utilStyles.radiusMd}
        />
        {groups.map(({ installment, payments, blockedBy }) => {
          const allSelected = payments.every((p) => isSelected(p._id));

          return (
            <InstallmentPanel
              key={installment._id}
              installment={installment}
              payments={payments}
              action={
                payments.length > 1 &&
                !blockedBy && (
                  <UnstyledButton
                    className={classes.panelAction}
                    aria-label={`${t(
                      allSelected
                        ? 'buttons.selectAll.clear'
                        : 'buttons.selectAll.label'
                    )}: ${installment.title}`}
                    onClick={() => togglePaymentsByInstallment(installment._id)}
                  >
                    {t(
                      allSelected
                        ? 'buttons.selectAll.clear'
                        : 'buttons.selectAll.label'
                    )}
                  </UnstyledButton>
                )
              }
            >
              <PaymentRows
                blockedNote={blockedBy && <BlockedNote payment={blockedBy} />}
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
            </InstallmentPanel>
          );
        })}
      </div>
    </>
  );
};

export default PaymentsList;
