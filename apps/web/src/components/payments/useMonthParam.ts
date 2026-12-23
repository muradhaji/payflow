import { useSearchParams } from 'react-router-dom';
import dayjs from 'dayjs';

const FORMAT = 'YYYY-MM';

// The month of the This month tab, kept in the address (?month=2027-01) so
// that it survives a reload and the Back button. Without one, or with an
// impossible one, it is the current month.
export const useMonthParam = (): [string, (month: string) => void] => {
  const [params, setParams] = useSearchParams();

  const current = dayjs().format(FORMAT);
  const param = params.get('month') ?? '';
  const month = /^\d{4}-(0[1-9]|1[0-2])$/.test(param) ? param : current;

  const setMonth = (next: string) =>
    setParams((params) => {
      const changed = new URLSearchParams(params);
      if (next === current) changed.delete('month');
      else changed.set('month', next);
      return changed;
    });

  return [month, setMonth];
};
