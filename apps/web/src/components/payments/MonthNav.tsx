import { useTranslation } from 'react-i18next';
import dayjs from 'dayjs';

import { ActionIcon, Group } from '@mantine/core';
import { MonthPickerInput } from '@mantine/dates';
import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react';

import type { Installment } from '@payflow/schemas';

import classes from './Payments.module.css';

const FORMAT = 'YYYY-MM';

interface MonthNavProps {
  month: string;
  onChange: (month: string) => void;
  installments: Installment[];
}

/**
 * The month of the By month tab: one month back or forward, or any month
 * from the picker. It goes from the first to the last month with a payment,
 * and always includes the current one.
 */
const MonthNav = ({ month, onChange, installments }: MonthNavProps) => {
  const { t } = useTranslation();

  const months = installments
    .flatMap((i) => i.monthlyPayments.map((p) => p.date.slice(0, 7)))
    .concat(dayjs().format(FORMAT))
    .sort();
  const first = months[0];
  const last = months[months.length - 1];

  const step = (by: 1 | -1) =>
    onChange(dayjs(month).add(by, 'month').format(FORMAT));

  return (
    <Group gap={8} wrap='nowrap' flex='none'>
      <ActionIcon
        variant='soft'
        size='sm'
        aria-label={t('components.payments.previousMonth')}
        onClick={() => step(-1)}
        disabled={month <= first}
      >
        <IconChevronLeft size={22} />
      </ActionIcon>

      <MonthPickerInput
        // The name replaces the shown month, so it has to say it too.
        aria-label={`${dayjs(month).format('MMMM YYYY')}. ${t('tooltips.monthSelector')}`}
        value={dayjs(month).toDate()}
        onChange={(date) => date && onChange(dayjs(date).format(FORMAT))}
        minDate={dayjs(first).toDate()}
        maxDate={dayjs(last).toDate()}
        valueFormat='MMMM YYYY'
        allowDeselect={false}
        variant='unstyled'
        classNames={{ input: classes.month }}
      />

      <ActionIcon
        variant='soft'
        size='sm'
        aria-label={t('components.payments.nextMonth')}
        onClick={() => step(1)}
        disabled={month >= last}
      >
        <IconChevronRight size={22} />
      </ActionIcon>
    </Group>
  );
};

export default MonthNav;
