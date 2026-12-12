import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { Button, Group } from '@mantine/core';

import { useAuth } from '../hooks/useAuth';

import Hero from './common/Hero/Hero';
import HeroBars from './common/Hero/HeroBars';
import { NAV_PATHS } from './common/Layout/useNavItems';

import classes from './Home.module.css';

const Home = () => {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuth();

  return (
    <Hero className={classes.home}>
      <div className={classes.text}>
        <h1>{t('components.home.title')}</h1>
        <p>{t('components.home.description')}</p>
        <Group gap={10}>
          <Button
            component={Link}
            to={isAuthenticated ? NAV_PATHS.dashboard : '/signup'}
            variant='white'
            color='brand'
          >
            {t('buttons.getStarted.label')}
          </Button>
          <Button
            component='a'
            href='https://muradhajiyev.vercel.app/projects'
            target='_blank'
            rel='noopener'
            className={classes.quiet}
          >
            {t('buttons.otherProjects.label')}
          </Button>
        </Group>
      </div>
      <HeroBars
        heights={[34, 52, 70, 100, 100, 70, 52, 52, 34, 22]}
        highlight={5}
      />
    </Hero>
  );
};

export default Home;
