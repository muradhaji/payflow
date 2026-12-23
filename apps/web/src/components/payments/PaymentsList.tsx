import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { LoadingOverlay, UnstyledButton } from '@mantine/core';

import type { Installment, MonthlyPayment } from '@payflow/schemas';

import { useSelectedPayments } from '../../hooks/useSelectedPayments';
import { useSetPaymentsPaid } from '../../hooks/useSetPaymentsPaid';

import PaymentRows from '../common/PaymentRows/PaymentRows';
import {
  SelectAllButton,
  SetPaidButton,
} from '../common/SelectionActions/SelectionActions';
import BlockedNote from './BlockedNote';
import InstallmentPanel from './InstallmentPanel';
import MoreButton from './MoreButton';
import Total from './Total';
import { shownWhenClosed, type PaymentTab } from './tabs';

import classes from './Payments.module.css';
import utilStyles from '../../styles/utils.module.css';

/** An installment and those of its payments that the tab lists. */
export interface PaymentGroup {
  installment: Installment;
  payments: MonthlyPayment[];
  /** An earlier unpaid month: none of the listed ones can be paid before it. */
  blockedBy: MonthlyPayment | null;
}

interface SelectableListProps {
  tab: PaymentTab;
  groups: PaymentGroup[];
  /** The paid state the button sets. */
  markPaid: boolean;
  /** Ids of the installments whose cards show all their payments. */
  openCards: string[];
  onToggleCard: (id: string) => void;
}

const SelectableList = ({
  tab,
  groups,
  markPaid,
  openCards,
  onToggleCard,
}: SelectableListProps) => {
  const { t } = useTranslation();
  const { submit, isLoading } = useSetPaymentsPaid();

  // By month also lists payments that are paid already: nothing to mark there.
  const toMark = groups
    .map((group) => ({
      ...group,
      payments: group.payments.filter((p) => p.paid !== markPaid),
    }))
    .filter(({ payments }) => payments.length > 0);
  // Blocked payments can't be selected, also not with Select all.
  const open = toMark.filter(({ blockedBy }) => !blockedBy);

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

  return (
    <>
      <div className={classes.toolbar}>
        <Total payments={groups.flatMap(({ payments }) => payments)} />
        {open.length > 0 && (
          <SelectAllButton
            isAllSelected={isAllSelected}
            onToggleAll={toggleAll}
          />
        )}
        {toMark.length > 0 && (
          <SetPaidButton
            markPaid={markPaid}
            amount={selectedPaymentsAmount}
            loading={isLoading}
            onClick={handleSubmit}
          />
        )}
      </div>

      <div className={classes.cards}>
        <LoadingOverlay
          visible={isLoading}
          loaderProps={{ children: <></> }}
          className={utilStyles.radiusMd}
        />
        {groups.map(({ installment, payments, blockedBy }) => {
          const selectable =
            open.find((group) => group.installment === installment)?.payments ??
            [];
          const isOpen = openCards.includes(installment._id);
          // Only hidden: Select all and the sums still count them.
          const hidden = payments.slice(
            shownWhenClosed(tab, payments) ?? payments.length
          );

          const allSelected = selectable.every((p) => isSelected(p._id));

          return (
            <InstallmentPanel
              key={installment._id}
              installment={installment}
              payments={payments}
              action={
                selectable.length > 1 && (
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
                payments={
                  isOpen
                    ? payments
                    : payments.slice(0, payments.length - hidden.length)
                }
                paidIsDone={markPaid}
                isSelected={isSelected}
                onToggle={(payment) =>
                  togglePayment({
                    installmentId: installment._id,
                    paymentId: payment._id,
                    paymentAmount: payment.amount,
                  })
                }
              />
              {hidden.length > 0 && (
                <MoreButton
                  title={installment.title}
                  isOpen={isOpen}
                  hidden={hidden.length}
                  hiddenSelected={
                    hidden.filter((p) => isSelected(p._id)).length
                  }
                  onClick={() => onToggleCard(installment._id)}
                />
              )}
            </InstallmentPanel>
          );
        })}
      </div>
    </>
  );
};

interface PaymentsListProps extends Omit<
  SelectableListProps,
  'openCards' | 'onToggleCard'
> {
  /** The selection starts empty when this changes: a month or a filter. */
  selectionKey: string;
}

/**
 * The payments of a tab, to select and mark. Rendered with a key per tab;
 * opened cards stay open until the tab changes.
 */
const PaymentsList = ({ selectionKey, ...props }: PaymentsListProps) => {
  const [openCards, setOpenCards] = useState<string[]>([]);

  return (
    <SelectableList
      key={selectionKey}
      {...props}
      openCards={openCards}
      onToggleCard={(id) =>
        setOpenCards((ids) =>
          ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id]
        )
      }
    />
  );
};

export default PaymentsList;
