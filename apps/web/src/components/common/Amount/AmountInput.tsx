import { useRef, useState } from 'react';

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
  // For onChange, which can run before the field is drawn again.
  const focusedRef = useRef(false);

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
        if (focusedRef.current) setTyped(next);
        onChange?.(next === '' ? '' : Number(next));
      }}
      // Not onFocus: the number field calls that one later, on a timer, when a
      // change may already have come in.
      onFocusCapture={() => {
        focusedRef.current = true;
        // The text must not change here (262.50 to 262.5): redrawing it drops
        // the selection that Tab makes, and typing would then add to the
        // amount instead of replacing it.
        setTyped(
          typeof value === 'number' && hasCents(currency)
            ? value.toFixed(2)
            : (value ?? '')
        );
      }}
      onBlur={(event) => {
        focusedRef.current = false;
        setTyped(null);
        onBlur?.(event);
      }}
    />
  );
};

export default AmountInput;
