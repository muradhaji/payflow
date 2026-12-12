import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { Box, Flex, Text, Title } from '@mantine/core';
import { showNotification } from '@mantine/notifications';

import { IconCheck, IconX } from '@tabler/icons-react';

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
      <Box p='sm'>
        <ResponsiveContainer>
          <Flex justify='space-between' align='center'>
            <Link to='/'>
              <Title order={2} size='h2' fw={700}>
                <Text c='brand' span inherit>
                  Pay
                </Text>
                <Text span inherit>
                  Flow
                </Text>
              </Title>
            </Link>

            <UserMenu />
          </Flex>
        </ResponsiveContainer>
      </Box>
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
