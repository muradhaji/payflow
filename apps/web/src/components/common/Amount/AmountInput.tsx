import { useState } from 'react';

import { NumberInput, type NumberInputProps } from '@mantine/core';
import { useTranslation } from 'react-i18next';

import { hasCents } from '@payflow/schemas';

import { useCurrency } from '../../../hooks/useCurrency';
import { amountStyle } from '../../../utils/formatAmount';

interface AmountInputProps extends Omit<NumberInputProps, 'onChange'> {
  /** Always a number, or '' when the field is empty. */
  onChange?: (value: number | '') => void;
  /** Without the currency's sign, for lists next to a total that has it. */
  plain?: boolean;
}

/** A money field, written the same way as `Amount`. */
const AmountInput = ({
  plain = false,
  value,
  onChange,
  onFocus,
  onBlur,
  ...props
}: AmountInputProps) => {
  const { i18n } = useTranslation();
  const currency = useCurrency();
  const { group, decimal, prefix, suffix } = amountStyle(
    currency,
    i18n.resolvedLanguage
  );

  // NumberInput reports "262.50" or "262." as text, not as a number. The
  // text stays here, so typing is not disturbed; the form gets the number.
  // null: the user is not in the field.
  const [typed, setTyped] = useState<number | string | null>(null);
  const isFocused = typed !== null;

  return (
    <NumberInput
      prefix={plain ? '' : prefix}
      suffix={plain ? '' : suffix}
      thousandSeparator={group}
      decimalSeparator={decimal}
      decimalScale={2}
      // Fills up to 2 decimals (262.50) once the user has left the field.
      fixedDecimalScale={!isFocused && hasCents(currency)}
      allowNegative={false}
      inputMode='decimal'
      hideControls
      size='md'
      {...props}
      value={isFocused ? typed : value}
      onChange={(next) => {
        if (isFocused) setTyped(next);
        onChange?.(next === '' ? '' : Number(next));
      }}
      onFocus={(event) => {
        setTyped(value ?? '');
        onFocus?.(event);
      }}
      onBlur={(event) => {
        setTyped(null);
        onBlur?.(event);
      }}
    />
  );
};

export default AmountInput;
