import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import { Trans, useTranslation } from 'react-i18next';

import {
  Button,
  Card,
  Flex,
  Loader,
  Checkbox,
  PasswordInput,
  Stack,
  Text,
  TextInput,
  Title,
} from '@mantine/core';

import { useAppSelector } from '../../app/hooks';
import { useLoginMutation, type ApiError } from '../../api/client';
import { useThemeColors } from '../../hooks/useThemeColors';
import { ERROR_MESSAGES, loginSchema, type LoginInput } from '@payflow/schemas';

const Login = () => {
  const navigate = useNavigate();
  const { themedColor } = useThemeColors();
  const { t } = useTranslation();

  const user = useAppSelector((state) => state.auth.user);
  const sessionExpired = useAppSelector((state) => state.auth.sessionExpired);
  const [login, { isLoading: loading, error }] = useLoginMutation();
  const apiError = (error as ApiError | undefined)?.code;

  const {
    register: formRegister,
    handleSubmit,
    formState: { errors: formErrors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    // Unchecked by default (spec 010): without it the login ends when the
    // browser closes, and after 24 hours at the latest.
    defaultValues: { remember: false },
  });

  const onSubmit = async (data: LoginInput) => {
    try {
      await login(data).unwrap();
      navigate('/payments', { replace: true });
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (user) {
      navigate('/payments', { replace: true });
    }
  }, [user, navigate]);

  return (
    <Flex flex={1} align='center' justify='center' p='md'>
      <Card
        p='lg'
        bg={themedColor('white', 'dark.7')}
        withBorder
        bdrs='sm'
        shadow='md'
        w='100%'
        maw={400}
      >
        <Stack gap='xl'>
          <Title order={2} size='h2' fw={700} ta='center'>
            <Trans
              i18nKey='forms.login.title'
              components={{
                1: <Text span c={themedColor('blue', 'blue.4')} inherit />,
                2: <Text span c={themedColor('gray.9', 'dark.0')} inherit />,
              }}
            />
          </Title>

          {sessionExpired && !apiError && (
            <Text c={themedColor('orange.8', 'orange.4')} size='sm' ta='center'>
              {t('forms.login.sessionExpired')}
            </Text>
          )}

          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <Stack gap='md'>
              <TextInput
                label={t('forms.login.fields.username.label')}
                labelProps={{ mb: 'xs' }}
                placeholder={t('forms.login.fields.username.placeholder')}
                {...formRegister('username')}
                error={
                  formErrors.username
                    ? t(
                        `forms.login.errors.form.${formErrors.username.message}`
                      )
                    : null
                }
                disabled={loading}
                radius='sm'
                size='md'
              />

              <PasswordInput
                label={t('forms.login.fields.password.label')}
                labelProps={{ mb: 'xs' }}
                placeholder={t('forms.login.fields.password.placeholder')}
                {...formRegister('password')}
                error={
                  formErrors.password
                    ? t(
                        `forms.login.errors.form.${formErrors.password.message}`
                      )
                    : null
                }
                disabled={loading}
                radius='sm'
                size='md'
              />

              <Checkbox
                label={t('forms.login.remember')}
                {...formRegister('remember')}
                disabled={loading}
              />

              <Button
                type='submit'
                fullWidth
                size='sm'
                loading={loading}
                loaderProps={{
                  children: <Loader size='sm' type='dots' color='white' />,
                }}
                color={themedColor('blue', 'blue.4')}
                radius='sm'
              >
                {t(`buttons.login.label`)}
              </Button>

              {apiError && (
                <Text c='red' size='sm'>
                  {t(`apiErrorMessages.${apiError}`, {
                    defaultValue: t(
                      `apiErrorMessages.${ERROR_MESSAGES.UNKNOWN}`
                    ),
                  })}
                </Text>
              )}

              <Flex justify='center' gap='xs'>
                <Text size='sm'>{t('forms.login.signupPrompt')}</Text>
                <Text
                  size='sm'
                  component={Link}
                  to='/signup'
                  c={themedColor('blue', 'blue.4')}
                  style={{ cursor: 'pointer', textDecoration: 'underline' }}
                >
                  {t('forms.login.signupLink')}
                </Text>
              </Flex>
            </Stack>
          </form>
        </Stack>
      </Card>
    </Flex>
  );
};

export default Login;
