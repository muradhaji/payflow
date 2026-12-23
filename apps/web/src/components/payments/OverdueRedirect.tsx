import { Navigate } from 'react-router-dom';

import { useKeepLabelFilter } from './useLabelFilter';

/** Old addresses of the Overdue tab: Unpaid starts with those payments. */
const OverdueRedirect = () => {
  const keepFilter = useKeepLabelFilter();

  return <Navigate to={keepFilter('/payments/remaining')} replace />;
};

export default OverdueRedirect;
