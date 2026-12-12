import { RingProgress } from '@mantine/core';

import type { MonthlyPayment } from '@payflow/schemas';

/** How many of an installment's payments are paid; the text beside says it. */
const ProgressRing = ({ payments }: { payments: MonthlyPayment[] }) => {
  const paid = payments.filter((p) => p.paid).length;

  return (
    <RingProgress
      size={52}
      thickness={6}
      // Round ends would draw a dot for nothing paid.
      roundCaps={paid > 0}
      rootColor='var(--pf-track)'
      sections={[
        { value: (paid / payments.length) * 100, color: 'var(--pf-accent)' },
      ]}
      aria-hidden
    />
  );
};

export default ProgressRing;
