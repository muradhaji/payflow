import type { ReactNode } from 'react';

import classes from './Hero.module.css';

/** The blue panel with a page's main number. */
const Hero = ({
  className = '',
  children,
}: {
  className?: string;
  children: ReactNode;
}) => <section className={`${classes.hero} ${className}`}>{children}</section>;

export default Hero;
