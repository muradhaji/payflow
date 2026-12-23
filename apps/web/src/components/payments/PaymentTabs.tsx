import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { useKeepLabelFilter } from './useLabelFilter';
import { PAYMENT_TABS, type PaymentTab } from './tabs';

import classes from './Payments.module.css';

/** Links, so every tab has its own address and the Back button works. */
const PaymentTabs = ({ active }: { active: PaymentTab }) => {
  const { t } = useTranslation();
  const keepFilter = useKeepLabelFilter();
  const activeRef = useRef<HTMLAnchorElement>(null);

  // On phones the tabs scroll sideways: keep the open one in sight.
  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, [active]);

  return (
    <nav className={classes.tabs} aria-label={t('components.payments.title')}>
      <div className={classes.tabList}>
        {PAYMENT_TABS.map((tab) => (
          <Link
            key={tab}
            ref={tab === active ? activeRef : undefined}
            to={keepFilter(`/payments/${tab}`)}
            className={classes.tab}
            aria-current={tab === active ? 'page' : undefined}
          >
            {t(`components.payments.tabs.${tab}`)}
          </Link>
        ))}
      </div>
    </nav>
  );
};

export default PaymentTabs;
