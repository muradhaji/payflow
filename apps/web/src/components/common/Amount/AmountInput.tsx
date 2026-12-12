import { NumberInput, type NumberInputProps } from '@mantine/core';
import { useTranslation } from 'react-i18next';

import {
  amountSeparators,
  currencySymbol,
  NBSP,
} from '../../../utils/formatAmount';

/** A money field, written the same way as `Amount`. */
const AmountInput = (props: NumberInputProps) => {
  const { i18n } = useTranslation();
  const { group, decimal } = amountSeparators(i18n.resolvedLanguage);

  return (
    <NumberInput
      suffix={`${NBSP}${currencySymbol()}`}
      thousandSeparator={group}
      decimalSeparator={decimal}
      decimalScale={2}
      allowNegative={false}
      inputMode='decimal'
      hideControls
      size='md'
      {...props}
    />
  );
};

export default AmountInput;
