import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { Button, Card, Text, Title } from '@mantine/core';

import classes from './NotFound.module.css';

const NotFound = () => {
  const { t } = useTranslation();

  return (
    <Card component='section' className={classes.root}>
      <div className={classes.code} aria-hidden>
        404
      </div>
      <Title order={1}>{t('components.notFound.title')}</Title>
      <Text c='dimmed'>{t('components.notFound.description')}</Text>
      <Button component={Link} to='/'>
        {t('components.notFound.button')}
      </Button>
    </Card>
  );
};

export default NotFound;
