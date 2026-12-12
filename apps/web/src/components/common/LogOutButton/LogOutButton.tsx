import { useTranslation } from 'react-i18next';
import { Button } from '@mantine/core';
import { IconDevices, IconLogout } from '@tabler/icons-react';

import { useAppDispatch } from '../../../app/hooks';
import { signOut } from '../../../features/auth/signOut';

// everywhere: Log out on all devices (spec 010).
function LogOutButton({ everywhere = false }: { everywhere?: boolean }) {
  const dispatch = useAppDispatch();

  const { t } = useTranslation();

  const handleLogout = () => {
    signOut(dispatch, everywhere);
  };

  return (
    <Button
      onClick={handleLogout}
      variant='subtle'
      leftSection={
        everywhere ? <IconDevices size={16} /> : <IconLogout size={16} />
      }
      color='danger'
      size='xs'
      justify='flex-start'
    >
      {t(everywhere ? 'buttons.logoutAll.label' : 'buttons.logout.label')}
    </Button>
  );
}

export default LogOutButton;
