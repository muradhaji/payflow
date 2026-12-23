import { labelStyle } from './labelStyle';

import classes from './Label.module.css';

interface LabelDotProps {
  color: string;
  /** In pixels. */
  size?: number;
}

/** A label's color on its own; its name has to be next to it. */
const LabelDot = ({ color, size = 8 }: LabelDotProps) => (
  <span
    aria-hidden
    className={classes.dot}
    style={{ ...labelStyle(color), width: size, height: size }}
  />
);

export default LabelDot;
