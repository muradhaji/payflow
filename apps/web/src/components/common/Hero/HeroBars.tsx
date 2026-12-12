import classes from './Hero.module.css';

interface HeroBarsProps {
  /** The bars' heights in percent. */
  heights: number[];
  /** The index of the white one. */
  highlight: number;
}

/** A picture of a payment plan, for pages without numbers of their own. */
const HeroBars = ({ heights, highlight }: HeroBarsProps) => (
  <div className={classes.bars} aria-hidden>
    {heights.map((height, i) => (
      <span
        key={i}
        style={{ height: `${height}%` }}
        data-highlight={i === highlight || undefined}
      />
    ))}
  </div>
);

export default HeroBars;
