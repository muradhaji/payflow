import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import dayjs from 'dayjs';

import { ActionIcon } from '@mantine/core';
import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react';

import { sumAmounts, type MonthlyPayment } from '@payflow/schemas';

import Amount from '../common/Amount/Amount';

import classes from './Dashboard.module.css';

/** All payments of a year, paid and unpaid: one bar per month that has any. */
const YearBars = ({ payments }: { payments: MonthlyPayment[] }) => {
  const { t, i18n } = useTranslation();
  const currentRef = useRef<HTMLLIElement>(null);

  const years = [...new Set(payments.map((p) => +p.date.slice(0, 4)))].sort();
  const thisYear = dayjs().year();
  const closest = years.reduce((best, year) =>
    Math.abs(year - thisYear) < Math.abs(best - thisYear) ? year : best
  );
  const [chosen, setChosen] = useState(closest);
  const year = years.includes(chosen) ? chosen : closest;
  const index = years.indexOf(year);

  const byMonth = new Map<string, number[]>();
  for (const { date, amount } of payments) {
    if (+date.slice(0, 4) !== year) continue;
    const month = date.slice(0, 7);
    byMonth.set(month, [...(byMonth.get(month) ?? []), amount]);
  }
  const months = [...byMonth]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, amounts]) => ({ month, amount: sumAmounts(amounts) }));
  const highest = Math.max(...months.map(({ amount }) => amount));
  const thisMonth = dayjs().format('YYYY-MM');

  // When the bars don't all fit, start at the current month. Only the bars
  // scroll, never the page.
  useEffect(() => {
    const bar = currentRef.current;
    const list = bar?.parentElement;
    if (!bar || !list) return;
    list.scrollLeft =
      bar.offsetLeft -
      list.offsetLeft -
      (list.clientWidth - bar.clientWidth) / 2;
  }, [year]);

  return (
    <div className={classes.heroPart}>
      <div className={classes.year}>
        <h2>{t('components.dashboard.year', { year })}</h2>
        <ActionIcon
          className={classes.yearButton}
          size={44}
          aria-label={t('components.dashboard.previousYear')}
          disabled={index === 0}
          onClick={() => setChosen(years[index - 1])}
        >
          <IconChevronLeft size={20} />
        </ActionIcon>
        <ActionIcon
          className={classes.yearButton}
          size={44}
          aria-label={t('components.dashboard.nextYear')}
          disabled={index === years.length - 1}
          onClick={() => setChosen(years[index + 1])}
        >
          <IconChevronRight size={20} />
        </ActionIcon>
      </div>

      {/* Focusable, so it also scrolls with the keyboard. */}
      <ul className={classes.bars} tabIndex={0}>
        {months.map(({ month, amount }) => (
          <li
            key={month}
            ref={month === thisMonth ? currentRef : undefined}
            className={classes.month}
            data-current={month === thisMonth || undefined}
            style={{ '--share': amount / highest } as CSSProperties}
          >
            <span className={classes.monthName}>
              {dayjs(month)
                .locale(i18n.resolvedLanguage ?? 'az')
                .format('MMM')}
            </span>
            <span className={classes.monthAmount}>
              <Amount value={amount} plain />
              <span className={classes.bar} />
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default YearBars;
