import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';

import { Checkbox, PasswordInput, TextInput } from '@mantine/core';

import { loginSchema, type LoginInput } from '@payflow/schemas';

import { useLoginMutation } from '../../api/client';
import { useAppSelector } from '../../app/hooks';

import AuthPage from './AuthPage';

const Login = () => {
  const { t } = useTranslation();
  const sessionExpired = useAppSelector((state) => state.auth.sessionExpired);
  const [login, { isLoading, error }] = useLoginMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    // Unchecked by default (spec 010): without it the login ends when the
    // browser closes, and after 24 hours at the latest.
    defaultValues: { username: '', password: '', remember: false },
  });

  const errorText = (code?: string) =>
    code && t(`forms.login.errors.form.${code}`);

  return (
    <AuthPage
      title={t('forms.login.title')}
      submitLabel={t('buttons.login.label')}
      other={{
        prompt: t('forms.login.signupPrompt'),
        label: t('forms.login.signupLink'),
        to: '/signup',
      }}
      notice={sessionExpired ? t('forms.login.sessionExpired') : undefined}
      error={error}
      loading={isLoading}
      // A successful login stores the user, and AuthPage opens the dashboard.
      onSubmit={handleSubmit(async (data) => {
        await login(data);
      })}
    >
      <TextInput
        {...register('username')}
        autoComplete='username'
        autoCapitalize='none'
        label={t('forms.login.fields.username.label')}
        placeholder={t('forms.login.fields.username.placeholder')}
        error={errorText(errors.username?.message)}
        disabled={isLoading}
        size='md'
      />
      <PasswordInput
        {...register('password')}
        autoComplete='current-password'
        label={t('forms.login.fields.password.label')}
        placeholder={t('forms.login.fields.password.placeholder')}
        error={errorText(errors.password?.message)}
        disabled={isLoading}
        size='md'
      />
      <Checkbox
        {...register('remember')}
        label={t('forms.login.remember')}
        disabled={isLoading}
        size='md'
      />
    </AuthPage>
  );
};

export default Login;
