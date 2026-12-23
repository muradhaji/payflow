import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { Modal, SegmentedControl, Text, UnstyledButton } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { IconCheck, IconX } from '@tabler/icons-react';

import {
  ERROR_MESSAGES,
  SUCCESS_MESSAGES,
  type DeleteAccountInput,
} from '@payflow/schemas';

import { useDeleteAccountMutation } from '../../../api/client';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import {
  closeDeleteModal,
  openDeleteModal,
} from '../../../features/auth/authSlice';
import { signOut } from '../../../features/auth/signOut';
import { useAuth } from '../../../hooks/useAuth';

import DeleteUserModal from '../DeleteUser/DeleteUserModal';
import CurrencyControl from './CurrencyControl';
import CurrencyModal from './CurrencyModal';
import ThemeControl from './ThemeControl';

import { useCurrencyChange } from './useCurrencyChange';

import classes from './AccountMenu.module.css';

const Setting = ({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) => (
  <div>
    <Text size='sm' c='dimmed' px='sm' pb={8}>
      {label}
    </Text>
    {children}
  </div>
);

interface AccountMenuProps {
  opened: boolean;
  onClose: () => void;
}

// Language, currency, theme and the account actions: under the header's button on wide
// screens, a sheet at the bottom on phones. Logged out it has no account
// actions, only Log in and Sign up.
function AccountMenu({ opened, onClose }: AccountMenuProps) {
  const { t, i18n } = useTranslation();
  const dispatch = useAppDispatch();
  const { isAuthenticated, user } = useAuth();

  const { modalOpened } = useAppSelector((state) => state.auth.delete);
  const [deleteAccount, { isLoading }] = useDeleteAccountMutation();

  const currencyChange = useCurrencyChange(onClose);

  const handleLogout = (everywhere: boolean) => {
    onClose();
    signOut(dispatch, everywhere);
  };

  const handleDelete = async (data: DeleteAccountInput) => {
    const result = await deleteAccount(data);

    if ('data' in result) {
      showNotification({
        message: t(
          `apiSuccessMessages.${
            result.data?.message || SUCCESS_MESSAGES.COMMON
          }`
        ),
        color: 'var(--pf-accent)',
        icon: <IconCheck />,
      });
      dispatch(closeDeleteModal());
      signOut(dispatch);
    } else {
      showNotification({
        message: t(
          `apiErrorMessages.${
            (result.error as { code?: string }).code || ERROR_MESSAGES.UNKNOWN
          }`
        ),
        color: 'danger',
        icon: <IconX />,
      });
    }
  };

  return (
    <>
      <Modal
        opened={opened}
        onClose={onClose}
        title={user?.username ?? t('nav.menu')}
        closeButtonProps={{
          'aria-label': t('accountMenu.close'),
          iconSize: 20,
        }}
        classNames={{
          inner: classes.inner,
          content: classes.content,
          header: classes.header,
          title: classes.title,
          close: classes.close,
          body: classes.body,
        }}
      >
        <Setting label={t('accountMenu.language')}>
          <SegmentedControl
            fullWidth
            aria-label={t('accountMenu.language')}
            value={i18n.resolvedLanguage}
            onChange={(language) => i18n.changeLanguage(language)}
            data={[
              { value: 'az', label: 'Azərbaycanca' },
              { value: 'en', label: 'English' },
            ]}
          />
        </Setting>

        {isAuthenticated && (
          <Setting label={t('accountMenu.currency')}>
            <CurrencyControl
              onChoose={currencyChange.choose}
              disabled={currencyChange.isLoading}
            />
          </Setting>
        )}

        <Setting label={t('accountMenu.theme')}>
          <ThemeControl />
        </Setting>

        <div className={classes.actions}>
          {isAuthenticated ? (
            <>
              <UnstyledButton
                component={Link}
                to='/labels'
                className={classes.action}
                onClick={onClose}
              >
                {t('components.labels.title')}
              </UnstyledButton>
              <UnstyledButton
                className={classes.action}
                onClick={() => handleLogout(false)}
              >
                {t('accountMenu.logout')}
              </UnstyledButton>
              <UnstyledButton
                className={classes.action}
                onClick={() => handleLogout(true)}
              >
                {t('accountMenu.logoutAll')}
              </UnstyledButton>
              <UnstyledButton
                className={classes.action}
                data-danger
                onClick={() => {
                  onClose();
                  dispatch(openDeleteModal());
                }}
              >
                {t('accountMenu.deleteAccount')}
              </UnstyledButton>
            </>
          ) : (
            <>
              <UnstyledButton
                component={Link}
                to='/login'
                className={classes.action}
                onClick={onClose}
              >
                {t('nav.login')}
              </UnstyledButton>
              <UnstyledButton
                component={Link}
                to='/signup'
                className={classes.action}
                onClick={onClose}
              >
                {t('nav.signup')}
              </UnstyledButton>
            </>
          )}
        </div>
      </Modal>

      <CurrencyModal {...currencyChange.modalProps} />

      <DeleteUserModal
        opened={modalOpened}
        onClose={() => dispatch(closeDeleteModal())}
        onConfirm={handleDelete}
        confirmLoading={isLoading}
      />
    </>
  );
}

export default AccountMenu;
