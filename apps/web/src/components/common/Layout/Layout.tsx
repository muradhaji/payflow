import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { useDisclosure } from '@mantine/hooks';
import { Text, useComputedColorScheme } from '@mantine/core';

import { PAGE_COLOR } from '../../../theme/theme';
import { useGetMeQuery } from '../../../api/client';
import { useAuth } from '../../../hooks/useAuth';

import AccountMenu from '../AccountMenu/AccountMenu';
import BottomBar from '../BottomBar/BottomBar';
import Header from '../Header/Header';

import classes from './Layout.module.css';

// The app shell (spec 011): every page renders inside it. The header scrolls
// with the page; on phones a logged-in user gets the floating bottom bar.
export default function Layout() {
  const { isAuthenticated } = useAuth();
  // The stored user may be old: another device can change the currency.
  useGetMeQuery(undefined, { skip: !isAuthenticated });

  const [menuOpened, menu] = useDisclosure(false);

  const scheme = useComputedColorScheme('light', {
    getInitialValueInEffect: false,
  });

  // The browser's address bar follows the theme.
  useEffect(() => {
    document
      .querySelector('meta[name=theme-color]')
      ?.setAttribute('content', PAGE_COLOR[scheme]);
  }, [scheme]);

  return (
    <div className={classes.shell} data-bar={isAuthenticated || undefined}>
      <Header onOpenMenu={menu.open} />

      <main className={classes.main}>
        <Outlet />
      </main>

      <Text
        component='footer'
        size='sm'
        c='dimmed'
        ta={{ base: 'center', sm: 'left' }}
        pt='xl'
      >
        © 2025 | Murad Hajiyev
      </Text>

      {isAuthenticated && <BottomBar onOpenMenu={menu.open} />}

      <AccountMenu opened={menuOpened} onClose={menu.close} />
    </div>
  );
}
