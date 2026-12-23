import { labelStyle } from './labelStyle';

import classes from './Label.module.css';

interface LabelChipProps {
  name: string;
  color: string;
}

/** A label: its name on its color (spec 021). */
const LabelChip = ({ name, color }: LabelChipProps) => (
  <span className={classes.chip} style={labelStyle(color)}>
    <span aria-hidden className={classes.dot} />
    <span className={classes.name}>{name}</span>
  </span>
);

export default LabelChip;
