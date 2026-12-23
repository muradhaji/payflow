import { UnstyledButton } from '@mantine/core';
import { IconX } from '@tabler/icons-react';

import { labelStyle } from './labelStyle';

import classes from './Label.module.css';

interface LabelChipProps {
  name: string;
  color: string;
  /** Adds a remove button, and makes the chip large enough to touch it. */
  remove?: { label: string; disabled?: boolean; onClick: () => void };
}

/** A label: its name on its color (spec 021). */
const LabelChip = ({ name, color, remove }: LabelChipProps) => (
  <span
    className={classes.chip}
    style={labelStyle(color)}
    data-removable={remove ? true : undefined}
  >
    <span aria-hidden className={classes.dot} />
    <span className={classes.name}>{name}</span>
    {remove && (
      <UnstyledButton
        className={classes.remove}
        aria-label={remove.label}
        disabled={remove.disabled}
        onClick={remove.onClick}
      >
        <IconX size={16} stroke={2.4} aria-hidden />
      </UnstyledButton>
    )}
  </span>
);

export default LabelChip;
