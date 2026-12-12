import { RingProgress } from '@mantine/core';

import type { MonthlyPayment } from '@payflow/schemas';

/** How many of an installment's payments are paid; the text beside says it. */
const ProgressRing = ({ payments }: { payments: MonthlyPayment[] }) => (
  <RingProgress
    size={52}
    thickness={6}
    roundCaps
    rootColor='var(--pf-track)'
    sections={[
      {
        value: (payments.filter((p) => p.paid).length / payments.length) * 100,
        color: 'var(--pf-accent)',
      },
    ]}
    aria-hidden
  />
);

export default ProgressRing;
