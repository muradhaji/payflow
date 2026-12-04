import { Outlet } from 'react-router-dom';

import ResponsiveContainer from '../common/ResponsiveContainer/ResponsiveContainer';

const InstallmentsLayout = () => (
  <ResponsiveContainer>
    <Outlet />
  </ResponsiveContainer>
);

export default InstallmentsLayout;
