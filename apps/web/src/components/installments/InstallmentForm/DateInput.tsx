import type { Ref } from 'react';
import dayjs from 'dayjs';

import { DatePickerInput, type DatePickerInputProps } from '@mantine/dates';

import { DATE_FORMATS } from '../../../constants/format';

interface DateInputProps extends Omit<
  DatePickerInputProps,
  'value' | 'onChange' | 'type'
> {
  /** YYYY-MM-DD, or empty. */
  value: string;
  onChange: (date: string) => void;
  ref?: Ref<HTMLButtonElement>;
}

/** A calendar date as the string the API uses (spec 006). */
const DateInput = ({
  value,
  onChange,
  'aria-label': ariaLabel,
  ...props
}: DateInputProps) => (
  <DatePickerInput
    size='md'
    valueFormat={DATE_FORMATS.SHOW}
    {...props}
    // The field is a button: its label replaces the date it shows, so the
    // name has to say both.
    aria-label={[
      ariaLabel ?? props.label,
      value && dayjs(value).format(DATE_FORMATS.SHOW),
    ]
      .filter(Boolean)
      .join(': ')}
    value={value ? dayjs(value).toDate() : null}
    onChange={(date) =>
      onChange(date ? dayjs(date).format(DATE_FORMATS.VALUE) : '')
    }
  />
);

export default DateInput;
