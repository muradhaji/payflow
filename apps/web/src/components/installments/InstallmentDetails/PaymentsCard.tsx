import {
  Badge,
  Button,
  Card,
  Flex,
  Grid,
  Loader,
  LoadingOverlay,
  Stack,
  Title,
  Tooltip,
} from '@mantine/core';

import { IconSquareCheck, IconSquareCheckFilled } from '@tabler/icons-react';

import { type ReactNode } from 'react';

import PaymentItem from '../PaymentItem/PaymentItem';
import EmptyState from '../../common/EmptyState/EmptyState';
import { useSelectedPayments } from '../../../hooks/useSelectedPayments';
import { useSetPaymentsPaid } from '../../../hooks/useSetPaymentsPaid';

import utilStyles from '../../../styles/utils.module.css';
import { useTranslation } from 'react-i18next';
import type { MonthlyPayment, Installment } from '@payflow/schemas';

interface PaymentsCardProps {
  title: string;
  button: {
    label: string;
    tooltip: string;
    color: string;
  };
  empty: {
    icon?: ReactNode;
    title: string;
  };
  filterCondition: (payment: MonthlyPayment) => boolean;
  installment: Installment;
  // The paid state the button sets: true for COMPLETE, false for CANCEL.
  markPaid: boolean;
}

const PaymentsCard = ({
  title,
  button,
  empty,
  filterCondition,
  installment,
  markPaid,
}: PaymentsCardProps) => {
  const { t } = useTranslation();
  const { submit, isLoading: loading } = useSetPaymentsPaid();

  const {
    isSelected,
    isAllSelected,
    selectedPayments,
    selectedPaymentsAmount,
    togglePayment,
    toggleAll,
    clearAll,
  } = useSelectedPayments({
    // Only the payments this card lists (paid or unpaid).
    installments: [
      {
        ...installment,
        monthlyPayments: installment.monthlyPayments.filter(filterCondition),
      },
    ],
  });

  const handleSubmit = async () => {
    await submit(selectedPayments, markPaid);
    clearAll();
  };

  const filteredPayments = installment.monthlyPayments.filter(filterCondition);

  return (
    <Card component={Stack} withBorder radius='sm' shadow='sm' gap='sm' p='lg'>
      <Flex justify='space-between' align='center' wrap='wrap' gap='xs'>
        <Title size='md'>{title}</Title>
        <Flex flex={1} justify='flex-end' align='center' gap='xs' wrap='nowrap'>
          {filteredPayments.length > 1 && (
            <Tooltip label={t('buttons.selectAll.tooltip')}>
              <Button
                variant='light'
                size='xs'
                onClick={toggleAll}
                leftSection={
                  isAllSelected ? (
                    <IconSquareCheckFilled />
                  ) : (
                    <IconSquareCheck />
                  )
                }
              >
                {t('buttons.selectAll.label')}
              </Button>
            </Tooltip>
          )}
          <Tooltip label={button.tooltip}>
            <Button
              loading={loading}
              loaderProps={{
                children: <Loader size='sm' type='dots' color='white' />,
              }}
              key='pay'
              variant='filled'
              size='xs'
              color={button.color}
              disabled={!(selectedPaymentsAmount > 0)}
              onClick={handleSubmit}
              rightSection={
                selectedPaymentsAmount > 0 && (
                  <Badge variant='white' color={button.color}>
                    {` ${selectedPaymentsAmount} ₼`}
                  </Badge>
                )
              }
            >
              {button.label}
            </Button>
          </Tooltip>
        </Flex>
      </Flex>
      {filteredPayments.length > 0 ? (
        <Grid gutter='sm' className='relative'>
          <LoadingOverlay
            visible={loading}
            loaderProps={{ children: <></> }}
            className={utilStyles.radiusSm}
          />
          {filteredPayments.map((payment) => (
            <Grid.Col span={{ base: 12, md: 6, lg: 4 }} key={payment._id}>
              <PaymentItem
                payment={payment}
                isSelected={isSelected(payment._id)}
                onToggle={(paymentId, paymentAmount) =>
                  togglePayment({
                    installmentId: installment._id,
                    paymentId,
                    paymentAmount,
                  })
                }
              />
            </Grid.Col>
          ))}
        </Grid>
      ) : (
        <EmptyState icon={empty.icon} description={empty.title} my='0' />
      )}
    </Card>
  );
};

export default PaymentsCard;
