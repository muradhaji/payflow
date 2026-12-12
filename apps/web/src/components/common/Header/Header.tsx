import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { ActionIcon, Button, Group } from '@mantine/core';
import { IconUser } from '@tabler/icons-react';

import { useAuth } from '../../../hooks/useAuth';
import { NAV_PATHS, useActiveNavItem } from '../Layout/useNavItems';

import classes from './Header.module.css';

function Header({ onOpenMenu }: { onOpenMenu: () => void }) {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuth();
  const active = useActiveNavItem();

  const menuButton = (
    <ActionIcon
      size={48}
      variant='default'
      className={classes.menuButton}
      aria-label={t(isAuthenticated ? 'nav.account' : 'nav.menu')}
      onClick={onOpenMenu}
    >
      <IconUser size={22} />
    </ActionIcon>
  );

  return (
    <header className={classes.header}>
      <Link to='/' className={classes.logo} aria-label={t('nav.home')}>
        payflow
      </Link>

      {isAuthenticated ? (
        <>
          <nav className={classes.segments} aria-label={t('nav.main')}>
            {(['dashboard', 'payments'] as const).map((item) => (
              <Link
                key={item}
                to={NAV_PATHS[item]}
                className={classes.segment}
                data-active={active === item || undefined}
                aria-current={active === item ? 'page' : undefined}
              >
                {t(`nav.${item}`)}
              </Link>
            ))}
          </nav>

          <Group gap='xs' wrap='nowrap' visibleFrom='sm'>
            <Button component={Link} to={NAV_PATHS.add} h={48} size='md'>
              {t('nav.addInstallment')}
            </Button>
            {menuButton}
          </Group>
        </>
      ) : (
        <Group gap='xs' wrap='nowrap'>
          <Button
            component={Link}
            to='/login'
            h={48}
            size='md'
            variant='default'
            className={classes.menuButton}
          >
            {t('nav.login')}
          </Button>
          <Button
            component={Link}
            to='/signup'
            h={48}
            size='md'
            visibleFrom='sm'
          >
            {t('nav.signup')}
          </Button>
          {menuButton}
        </Group>
      )}
    </header>
  );
}

export default Header;
