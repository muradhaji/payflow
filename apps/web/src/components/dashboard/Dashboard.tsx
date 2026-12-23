import { Skeleton, Stack } from '@mantine/core';

import { useGetInstallmentsQuery } from '../../api/client';

import ActiveInstallments from './ActiveInstallments';
import ByLabel from './ByLabel';
import DueNow from './DueNow';
import FirstInstallment from './FirstInstallment';
import LeftToPay from './LeftToPay';
import TabCards from './TabCards';

import classes from './Dashboard.module.css';

/** What is left to pay and what to pay now (spec 014). */
const Dashboard = () => {
  const { data: installments = [], isLoading } = useGetInstallmentsQuery();

  if (isLoading) return <Skeleton h={420} radius='xl' />;
  if (installments.length === 0) return <FirstInstallment />;

  return (
    <Stack gap='md'>
      <LeftToPay installments={installments} />
      <TabCards installments={installments} />
      <div className={classes.columns}>
        <DueNow installments={installments} />
        <ActiveInstallments installments={installments} />
      </div>
      <ByLabel installments={installments} />
    </Stack>
  );
};

export default Dashboard;
