import { UnstyledButton } from '@mantine/core';
import { IconArrowsShuffle } from '@tabler/icons-react';

import LabelDot from '../common/Label/LabelDot';

import classes from './Labels.module.css';

interface ColorSwatchProps {
  color: string;
  /** The color's name, for screen readers and as a tooltip. */
  label: string;
  selected: boolean;
  /** Marks the random color with a small icon. */
  isRandom?: boolean;
  onSelect: () => void;
}

const ColorSwatch = ({
  color,
  label,
  selected,
  isRandom = false,
  onSelect,
}: ColorSwatchProps) => (
  <UnstyledButton
    className={classes.swatch}
    aria-label={label}
    title={label}
    aria-pressed={selected}
    onClick={onSelect}
  >
    <LabelDot color={color} size={24} />
    {isRandom && (
      <span className={classes.randomMark}>
        <IconArrowsShuffle size={12} stroke={2.4} aria-hidden />
      </span>
    )}
  </UnstyledButton>
);

export default ColorSwatch;
