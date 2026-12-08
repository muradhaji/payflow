import { useTranslation } from 'react-i18next';
import { Button, useMantineTheme } from '@mantine/core';
import { IconDevices, IconLogout } from '@tabler/icons-react';

import { useAppDispatch } from '../../../app/hooks';
import { signOut } from '../../../features/auth/signOut';
import { useThemeColors } from '../../../hooks/useThemeColors';

// everywhere: Log out on all devices (spec 010).
function LogOutButton({ everywhere = false }: { everywhere?: boolean }) {
  const dispatch = useAppDispatch();

  const { t } = useTranslation();
  const { themedColor } = useThemeColors();
  const { colors } = useMantineTheme();

  const handleLogout = () => {
    signOut(dispatch, everywhere);
  };

  return (
    <Button
      onClick={handleLogout}
      variant='subtle'
      leftSection={
        everywhere ? (
          <IconDevices
            size={16}
            color={themedColor(colors.red[6], colors.red[4])}
          />
        ) : (
          <IconLogout
            size={16}
            color={themedColor(colors.red[6], colors.red[4])}
          />
        )
      }
      color={themedColor(colors.red[6], colors.red[4])}
      size='xs'
      justify='flex-start'
    >
      {t(everywhere ? 'buttons.logoutAll.label' : 'buttons.logout.label')}
    </Button>
  );
}

export default LogOutButton;
