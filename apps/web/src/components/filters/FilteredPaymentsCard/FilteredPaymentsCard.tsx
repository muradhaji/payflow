import { useTranslation } from 'react-i18next';

import { Link } from 'react-router-dom';
import {
  IconCalendarDollar,
  IconDots,
  IconSquareRoundedChevronDown,
} from '@tabler/icons-react';
import {
  Accordion,
  ActionIcon,
  Button,
  Card,
  Group,
  Text,
  Tooltip,
} from '@mantine/core';

import { sumAmounts, type Installment } from '@payflow/schemas';

import Amount from '../../common/Amount/Amount';
import PaymentRows from '../../common/PaymentRows/PaymentRows';

import utilStyles from '../../../styles/utils.module.css';
import type { IPaymentUpdate } from '../../../types/installment';

interface FilteredPaymentsCardProps {
  /** With only the payments to list. */
  installment: Installment;
  isSelected: (paymentId: string) => boolean;
  togglePayment: (payment: IPaymentUpdate) => void;
  toggleAllPayments: (installmentId: string) => void;
}

const FilteredPaymentsCard = ({
  installment: { _id: installmentId, title, monthlyPayments: payments },
  isSelected,
  togglePayment,
  toggleAllPayments,
}: FilteredPaymentsCardProps) => {
  const { t } = useTranslation();

  return (
    <Card p='md'>
      <Group justify='space-between' wrap='nowrap' mb='sm' pl={6}>
        <Text fw={650} size='lg'>
          {title}
        </Text>
        <Group gap='xs' wrap='nowrap' className={utilStyles.noShrink}>
          <Text fw={650} size='lg'>
            <Amount value={sumAmounts(payments.map((p) => p.amount))} />
          </Text>
          <Tooltip label={t('tooltips.details')}>
            <ActionIcon
              component={Link}
              to={`/payments/details/${installmentId}`}
              aria-label={t('tooltips.details')}
              variant='subtle'
              color='gray'
              size='lg'
            >
              <IconDots size={20} />
            </ActionIcon>
          </Tooltip>
        </Group>
      </Group>

      <Accordion
        variant='filled'
        chevron={<IconSquareRoundedChevronDown color='var(--pf-muted)' />}
        chevronSize={20}
      >
        <Accordion.Item value='payments'>
          <Accordion.Control
            icon={<IconCalendarDollar size={20} color='var(--pf-muted)' />}
          >
            <Text size='sm' fw={600} c='dimmed'>
              {t('components.filteredPaymentsTable.accordionLabel')}
            </Text>
          </Accordion.Control>
          <Accordion.Panel>
            {payments.length > 1 && (
              <Group justify='flex-end'>
                <Button
                  variant='subtle'
                  size='compact-sm'
                  mih={44}
                  aria-pressed={payments.every((p) => isSelected(p._id))}
                  onClick={() => toggleAllPayments(installmentId)}
                >
                  {t('tooltips.selectAll')}
                </Button>
              </Group>
            )}
            <PaymentRows
              payments={payments}
              isSelected={isSelected}
              onToggle={(payment) =>
                togglePayment({
                  installmentId,
                  paymentId: payment._id,
                  paymentAmount: payment.amount,
                })
              }
            />
          </Accordion.Panel>
        </Accordion.Item>
      </Accordion>
    </Card>
  );
};

export default FilteredPaymentsCard;
