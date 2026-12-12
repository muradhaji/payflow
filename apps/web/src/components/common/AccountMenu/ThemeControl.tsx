import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import { SegmentedControl, useMantineColorScheme } from '@mantine/core';

import { PAGE_COLOR } from '../../../theme/theme';

const ThemeControl = () => {
  const { t } = useTranslation();
  const { setColorScheme, colorScheme } = useMantineColorScheme();
  const scheme = colorScheme === 'dark' ? 'dark' : 'light';

  // The browser's address bar follows the theme.
  useEffect(() => {
    document
      .querySelector('meta[name=theme-color]')
      ?.setAttribute('content', PAGE_COLOR[scheme]);
  }, [scheme]);

  return (
    <SegmentedControl
      fullWidth
      aria-label={t('accountMenu.theme')}
      value={scheme}
      onChange={(value) => setColorScheme(value as 'light' | 'dark')}
      data={[
        { value: 'light', label: t('accountMenu.themes.light') },
        { value: 'dark', label: t('accountMenu.themes.dark') },
      ]}
    />
  );
};

export default ThemeControl;
