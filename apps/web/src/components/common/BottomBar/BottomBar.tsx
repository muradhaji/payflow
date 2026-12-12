import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { UnstyledButton } from '@mantine/core';
import { IconHome, IconList, IconPlus, IconUser } from '@tabler/icons-react';

import { NAV_PATHS, useActiveNavItem } from '../Layout/useNavItems';

import classes from './BottomBar.module.css';

const ITEMS = [
  { item: 'dashboard', Icon: IconHome },
  { item: 'payments', Icon: IconList },
  { item: 'add', Icon: IconPlus },
] as const;

// The phone navigation; wider screens have it in the header. Only the active
// item shows its name, the others have it for screen readers.
function BottomBar({ onOpenMenu }: { onOpenMenu: () => void }) {
  const { t } = useTranslation();
  const active = useActiveNavItem();

  return (
    <nav className={classes.bar} aria-label={t('nav.main')}>
      {ITEMS.map(({ item, Icon }) => (
        <Link
          key={item}
          to={NAV_PATHS[item]}
          className={classes.item}
          data-active={active === item || undefined}
          aria-current={active === item ? 'page' : undefined}
          aria-label={t(`nav.${item}`)}
        >
          <Icon size={22} />
          {active === item && t(`nav.${item}`)}
        </Link>
      ))}
      <UnstyledButton
        className={classes.item}
        aria-label={t('nav.account')}
        onClick={onOpenMenu}
      >
        <IconUser size={22} />
      </UnstyledButton>
    </nav>
  );
}

export default BottomBar;
