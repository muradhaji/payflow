import type { CSSProperties } from 'react';

import { labelTones } from '@payflow/schemas';

/** A label's colors for both themes, as the variables of Label.module.css. */
export const labelStyle = (color: string): CSSProperties => {
  const light = labelTones(color, 'light');
  const dark = labelTones(color, 'dark');

  return {
    '--label-background-light': light.background,
    '--label-text-light': light.text,
    '--label-dot-light': light.dot,
    '--label-background-dark': dark.background,
    '--label-text-dark': dark.text,
    '--label-dot-dark': dark.dot,
  } as CSSProperties;
};
