import type { FormEventHandler, ReactNode } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { Button, Card, Text, Title } from '@mantine/core';

import { ERROR_MESSAGES } from '@payflow/schemas';

import type { ApiError } from '../../api/client';
import { useAuth } from '../../hooks/useAuth';
import { apiErrorMessage } from '../../utils/apiError';

import FormMessage from '../common/FormMessage/FormMessage';
import Hero from '../common/Hero/Hero';
import HeroBars from '../common/Hero/HeroBars';
import { NAV_PATHS } from '../common/Layout/useNavItems';

import classes from './AuthPage.module.css';

interface AuthPageProps {
  title: string;
  submitLabel: string;
  /** The link to the other form. */
  other: { prompt: string; label: string; to: string };
  /** Something to know before filling in the form. */
  notice?: string;
  error: unknown;
  loading: boolean;
  onSubmit: FormEventHandler<HTMLFormElement>;
  children: ReactNode;
}

/** The layout of Log in and Sign up. Logged in, both open the dashboard. */
const AuthPage = ({
  title,
  submitLabel,
  other,
  notice,
  error,
  loading,
  onSubmit,
  children,
}: AuthPageProps) => {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) return <Navigate to={NAV_PATHS.dashboard} replace />;

  return (
    <div className={classes.page}>
      <Hero className={classes.panel}>
        <p className={classes.headline}>{t('forms.auth.headline')}</p>
        <HeroBars heights={[100, 84, 84, 66, 66, 40, 22]} highlight={0} />
      </Hero>

      <Card
        component='form'
        noValidate
        onSubmit={onSubmit}
        className={classes.form}
      >
        <Title order={1}>{title}</Title>

        {notice && !error && <FormMessage tone='info'>{notice}</FormMessage>}

        {children}

        {Boolean(error) && (
          <FormMessage>
            {apiErrorMessage(
              t,
              (error as ApiError).code,
              t(`apiErrorMessages.${ERROR_MESSAGES.UNKNOWN}`)
            )}
          </FormMessage>
        )}

        <Button type='submit' fullWidth loading={loading}>
          {submitLabel}
        </Button>

        <Text c='dimmed' ta='center'>
          {other.prompt}{' '}
          <Link to={other.to} className={classes.other}>
            {other.label}
          </Link>
        </Text>
      </Card>
    </div>
  );
};

export default AuthPage;
