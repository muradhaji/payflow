import { IconLoader } from '@tabler/icons-react';

import classes from './FullPageSpinner.module.css';

const FullPageSpinner = () => {
  return (
    <div className={classes.root}>
      <IconLoader size={32} className={classes.icon} />
    </div>
  );
};

export default FullPageSpinner;
