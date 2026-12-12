import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { Button } from '@mantine/core';

import Hero from '../common/Hero/Hero';
import { NAV_PATHS } from '../common/Layout/useNavItems';

import classes from './Dashboard.module.css';

/** The dashboard of a user with nothing in it yet. */
const FirstInstallment = () => {
  const { t } = useTranslation();

  return (
    <Hero className={classes.first}>
      <div className={classes.firstText}>
        <h1>{t('components.dashboard.first.title')}</h1>
        <p>{t('components.dashboard.first.description')}</p>
        <Button
          component={Link}
          to={NAV_PATHS.add}
          variant='white'
          color='brand'
        >
          {t('nav.addInstallment')}
        </Button>
      </div>
      <div className={classes.firstBars} aria-hidden>
        {Array.from({ length: 6 }, (_, i) => (
          <span key={i} />
        ))}
      </div>
    </Hero>
  );
};

export default FirstInstallment;
