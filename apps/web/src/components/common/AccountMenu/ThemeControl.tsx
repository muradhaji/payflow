import { useTranslation } from 'react-i18next';

import {
  SegmentedControl,
  useMantineColorScheme,
  type MantineColorScheme,
} from '@mantine/core';

const SCHEMES: MantineColorScheme[] = ['auto', 'light', 'dark'];

/** Auto follows the device's setting; the choice is kept in this browser. */
const ThemeControl = () => {
  const { t } = useTranslation();
  const { setColorScheme, colorScheme } = useMantineColorScheme();

  return (
    <SegmentedControl
      fullWidth
      aria-label={t('accountMenu.theme')}
      value={colorScheme}
      onChange={(value) => setColorScheme(value as MantineColorScheme)}
      data={SCHEMES.map((scheme) => ({
        value: scheme,
        label: t(`accountMenu.themes.${scheme}`),
      }))}
    />
  );
};

export default ThemeControl;
