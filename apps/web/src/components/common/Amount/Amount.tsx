import { useTranslation } from 'react-i18next';

import { useCurrency } from '../../../hooks/useCurrency';
import { formatAmount, formatNumber } from '../../../utils/formatAmount';

import classes from './Amount.module.css';

interface AmountProps {
  value: number;
  /** Without the currency's sign, for lists next to a total that has it. */
  plain?: boolean;
}

/** Money on a page. It takes its size, weight and color from the text around. */
const Amount = ({ value, plain = false }: AmountProps) => {
  const { i18n } = useTranslation();
  const currency = useCurrency();
  const format = plain ? formatNumber : formatAmount;

  return (
    <span className={classes.amount}>
      {format(value, currency, i18n.resolvedLanguage)}
    </span>
  );
};

export default Amount;
