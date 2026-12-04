import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { Card, Flex, Text, Title } from '@mantine/core';
import { showNotification } from '@mantine/notifications';

import { IconCheck, IconX } from '@tabler/icons-react';

import { useThemeColors } from '../../../hooks/useThemeColors';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';

import UserMenu from '../UserMenu/UserMenu';
import ResponsiveContainer from '../ResponsiveContainer/ResponsiveContainer';
import DeleteUserModal from '../DeleteUser/DeleteUserModal';

import { closeDeleteModal } from '../../../features/auth/authSlice';
import { signOut } from '../../../features/auth/signOut';
import { useDeleteAccountMutation } from '../../../api/client';

import {
  ERROR_MESSAGES,
  SUCCESS_MESSAGES,
  type DeleteAccountInput,
} from '@payflow/schemas';

function Header() {
  const { t } = useTranslation();
  const { themedColor } = useThemeColors();

  const dispatch = useAppDispatch();
  const { modalOpened } = useAppSelector((state) => state.auth.delete);
  const [deleteAccount, { isLoading: loading }] = useDeleteAccountMutation();

  const handleDelete = async (data: DeleteAccountInput) => {
    const result = await deleteAccount(data);

    if ('data' in result) {
      showNotification({
        message: t(
          `apiSuccessMessages.${
            result.data?.message || SUCCESS_MESSAGES.COMMON
          }`
        ),
        color: 'green',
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
        color: 'red',
        icon: <IconX />,
      });
    }
  };

  return (
    <>
      <Card bg={themedColor('gray.1', 'dark.7')} radius={0} p='sm' shadow='lg'>
        <ResponsiveContainer>
          <Flex justify='space-between' align='center'>
            <Link to='/'>
              <Title order={2} size='h2' fw={700}>
                <Text c={themedColor('blue', 'blue.4')} span inherit>
                  Pay
                </Text>
                <Text c={themedColor('gray.9', 'dark.0')} span inherit>
                  Flow
                </Text>
              </Title>
            </Link>

            <UserMenu />
          </Flex>
        </ResponsiveContainer>
      </Card>
      <DeleteUserModal
        opened={modalOpened}
        onClose={() => {
          dispatch(closeDeleteModal());
        }}
        onConfirm={handleDelete}
        confirmLoading={loading}
      />
    </>
  );
}

export default Header;
