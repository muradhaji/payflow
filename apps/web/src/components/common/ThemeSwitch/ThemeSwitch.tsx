import { Switch, Text, useMantineColorScheme } from '@mantine/core';
import { IconMoonStars, IconSun } from '@tabler/icons-react';
import { useEffect } from 'react';
import { PAGE_COLOR } from '../../../theme/theme';

const ThemeSwitch = () => {
  const { setColorScheme, colorScheme } = useMantineColorScheme();

  useEffect(() => {
    const metaTheme = document.querySelector('meta[name=theme-color]');
    if (metaTheme) {
      metaTheme.setAttribute(
        'content',
        PAGE_COLOR[colorScheme === 'dark' ? 'dark' : 'light']
      );
    }
  }, [colorScheme]);

  return (
    <Switch
      size='md'
      px='xs'
      label={
        <Text size='xs' fw={600} c='brand'>
          THEME
        </Text>
      }
      labelPosition='left'
      onLabel={
        <IconSun size={16} stroke={2} color='var(--mantine-color-white)' />
      }
      offLabel={<IconMoonStars size={16} stroke={2} color='var(--pf-accent)' />}
      checked={colorScheme === 'light'}
      onChange={(e) => {
        setColorScheme(e.target.checked ? 'light' : 'dark');
      }}
      styles={{
        labelWrapper: {
          justifyContent: 'center',
        },
      }}
    />
  );
};

export default ThemeSwitch;
