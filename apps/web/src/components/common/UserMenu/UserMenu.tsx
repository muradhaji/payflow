import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { Menu, Button, Stack } from '@mantine/core';

import {
  IconLogin,
  IconMenu2,
  IconUserX,
  IconWallet,
} from '@tabler/icons-react';

import { useAuth } from '../../../hooks/useAuth';
import { useAppDispatch } from '../../../app/hooks';

import LanguageSwitcher from '../LanguageSwitcher/LanguageSwitcher';
import LogOutButton from '../LogOutButton/LogOutButton';
import ThemeSwitch from '../ThemeSwitch/ThemeSwitch';

import { openDeleteModal } from '../../../features/auth/authSlice';

const UserMenu = () => {
  const dispatch = useAppDispatch();
  const { isAuthenticated, user } = useAuth();
  const { t } = useTranslation();

  return (
    <Menu shadow='md' position='bottom-end'>
      <Menu.Target>
        <Button
          variant='filled'
          rightSection={<IconMenu2 size={18} />}
          size='xs'
          tt='uppercase'
        >
          {isAuthenticated && user ? user.username : t('buttons.menu.label')}
        </Button>
      </Menu.Target>

      <Menu.Dropdown>
        <Stack gap='0'>
          <Button
            component={Link}
            to='/payments'
            leftSection={<IconWallet size={16} />}
            variant='subtle'
            size='xs'
            justify='flex-start'
          >
            {t('buttons.payments.label')}
          </Button>

          <Menu.Divider />

          <Stack gap='xs'>
            <LanguageSwitcher />
            <ThemeSwitch />
          </Stack>

          <Menu.Divider />

          {isAuthenticated ? (
            <>
              <Button
                onClick={() => {
                  dispatch(openDeleteModal());
                }}
                variant='subtle'
                leftSection={<IconUserX size={16} />}
                color='danger'
                size='xs'
                justify='flex-start'
              >
                {t('buttons.deleteUser.label')}
              </Button>

              <LogOutButton />
              <LogOutButton everywhere />
            </>
          ) : (
            <Button
              variant='subtle'
              justify='flex-start'
              leftSection={<IconLogin size={16} />}
              component={Link}
              to='/login'
              size='xs'
            >
              {t('buttons.login.label')}
            </Button>
          )}
        </Stack>
      </Menu.Dropdown>
    </Menu>
  );
};

export default UserMenu;
