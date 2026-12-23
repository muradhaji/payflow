import { useTranslation } from 'react-i18next';

import { Title } from '@mantine/core';

import type { Installment } from '@payflow/schemas';

import InstallmentPanel from './InstallmentPanel';
import Total from './Total';

import classes from './Payments.module.css';

const Panels = ({ installments }: { installments: Installment[] }) => (
  <div className={classes.cards}>
    {installments.map((installment) => (
      <InstallmentPanel
        key={installment._id}
        installment={installment}
        payments={installment.monthlyPayments}
      />
    ))}
  </div>
);

/** The All tab: the full price of each, nothing to tick, and the finished installments at the end. */
const AllInstallments = ({ installments }: { installments: Installment[] }) => {
  const { t } = useTranslation();

  const isFinished = (i: Installment) => i.monthlyPayments.every((p) => p.paid);
  const active = installments.filter((i) => !isFinished(i));
  const finished = installments.filter(isFinished);

  return (
    <>
      <Total payments={installments.flatMap((i) => i.monthlyPayments)} />
      {active.length > 0 && <Panels installments={active} />}
      {finished.length > 0 && (
        <>
          <Title order={2} mt='sm'>
            {t('components.payments.finished')}
          </Title>
          <Panels installments={finished} />
        </>
      )}
    </>
  );
};

export default AllInstallments;
