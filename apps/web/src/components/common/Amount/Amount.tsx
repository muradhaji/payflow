import { useFormatAmount } from '../../../utils/formatAmount';

import classes from './Amount.module.css';

interface AmountProps {
  value: number;
  currency?: string;
}

/** Money on a page. It takes its size, weight and color from the text around. */
const Amount = ({ value, currency }: AmountProps) => {
  const formatAmount = useFormatAmount();

  return (
    <span className={classes.amount}>{formatAmount(value, currency)}</span>
  );
};

export default Amount;
