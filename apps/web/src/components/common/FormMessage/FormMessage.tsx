import type { ReactNode, Ref } from 'react';

import classes from './FormMessage.module.css';

interface FormMessageProps {
  /** `info` for something to know, `danger` (default) for something wrong. */
  tone?: 'info' | 'danger';
  children: ReactNode;
  ref?: Ref<HTMLParagraphElement>;
}

/** A message about a whole form; screen readers announce it. */
const FormMessage = ({ tone = 'danger', children, ref }: FormMessageProps) => (
  <p
    ref={ref}
    role={tone === 'danger' ? 'alert' : 'status'}
    className={classes.message}
    data-tone={tone}
  >
    {children}
  </p>
);

export default FormMessage;
