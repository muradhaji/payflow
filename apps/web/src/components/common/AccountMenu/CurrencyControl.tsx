import { useTranslation } from 'react-i18next';

import { NativeSelect } from '@mantine/core';
import { IconChevronDown } from '@tabler/icons-react';

import { CURRENCIES, CURRENCY_CODES, type Currency } from '@payflow/schemas';

import { useCurrency } from '../../../hooks/useCurrency';

import classes from './AccountMenu.module.css';

// Each option starts with the code, so typing "US" finds USD. A currency
// without a sign shows only its code.
const OPTIONS = CURRENCY_CODES.map((code) => ({
  value: code,
  label: CURRENCIES[code] === code ? code : `${code} ${CURRENCIES[code]}`,
}));

interface CurrencyControlProps {
  onChoose: (currency: Currency) => void;
  disabled: boolean;
}

/** The browser's own select: 155 options, and phones have a good picker. */
const CurrencyControl = ({ onChoose, disabled }: CurrencyControlProps) => {
  const { t } = useTranslation();

  return (
    <NativeSelect
      aria-label={t('accountMenu.currency')}
      data={OPTIONS}
      value={useCurrency()}
      onChange={(event) => onChoose(event.currentTarget.value as Currency)}
      disabled={disabled}
      rightSection={<IconChevronDown size={20} />}
      classNames={{ input: classes.select, section: classes.selectIcon }}
    />
  );
};

export default CurrencyControl;
