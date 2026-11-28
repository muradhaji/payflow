import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { Trans, useTranslation } from 'react-i18next';

import {
  Button,
  Card,
  Flex,
  Loader,
  PasswordInput,
  Stack,
  Text,
  TextInput,
  Title,
} from '@mantine/core';

import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { signup } from '../../features/auth/authSlice';
import { useThemeColors } from '../../hooks/useThemeColors';
import { ERROR_MESSAGES, signupSchema } from '@payflow/schemas';

// The shared sign-up schema plus the form-only confirm field. The match check
// also runs while other fields are invalid, so every error shows at once.
const signupFormSchema = signupSchema
  .extend({
    confirmPassword: z
      .string()
      .min(1, ERROR_MESSAGES.AUTH.CONFIRM_PASSWORD_REQUIRED),
  })
  .refine((form) => form.password === form.confirmPassword, {
    message: ERROR_MESSAGES.AUTH.CONFIRM_PASSWORD_MATCH,
    path: ['confirmPassword'],
    when: () => true,
  });

type SignupFormInputs = z.infer<typeof signupFormSchema>;

const SignUp = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const { loading, error: apiError } = useAppSelector((state) => state.auth);
  const { t: translate } = useTranslation();

  const { themedColor } = useThemeColors();

  const {
    register: formRegister,
    handleSubmit,
    formState: { errors: formErrors },
  } = useForm<SignupFormInputs>({
    resolver: zodResolver(signupFormSchema),
  });

  const onSubmit = async (data: SignupFormInputs) => {
    try {
      await dispatch(signup(data)).unwrap();
      navigate('/payments', { replace: true });
    } catch (err) {
      console.error(err);
    }
  };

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
              i18nKey='forms.signup.title'
              components={{
                1: <Text span c={themedColor('blue', 'blue.4')} inherit />,
                2: <Text span c={themedColor('gray.9', 'dark.0')} inherit />,
              }}
            />
          </Title>

          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <Stack gap='md'>
              <TextInput
                label={translate('forms.signup.fields.username.label')}
                labelProps={{ mb: 'xs' }}
                placeholder={translate(
                  'forms.signup.fields.username.placeholder'
                )}
                {...formRegister('username')}
                error={
                  formErrors.username
                    ? translate(
                        `forms.signup.errors.form.${formErrors.username.message}`
                      )
                    : null
                }
                disabled={loading}
                radius='sm'
                size='md'
              />

              <PasswordInput
                label={translate('forms.signup.fields.password.label')}
                labelProps={{ mb: 'xs' }}
                placeholder={translate(
                  'forms.signup.fields.password.placeholder'
                )}
                {...formRegister('password')}
                error={
                  formErrors.password
                    ? translate(
                        `forms.signup.errors.form.${formErrors.password.message}`
                      )
                    : null
                }
                disabled={loading}
                radius='sm'
                size='md'
              />

              <PasswordInput
                label={translate('forms.signup.fields.confirmPassword.label')}
                labelProps={{ mb: 'xs' }}
                placeholder={translate(
                  'forms.signup.fields.confirmPassword.placeholder'
                )}
                {...formRegister('confirmPassword')}
                error={
                  formErrors.confirmPassword
                    ? translate(
                        `forms.signup.errors.form.${formErrors.confirmPassword.message}`
                      )
                    : null
                }
                disabled={loading}
                radius='sm'
                size='md'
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
                {translate(`buttons.signup.label`)}
              </Button>

              {apiError && (
                <Text c='red' size='sm'>
                  {translate(`apiErrorMessages.${apiError}`, {
                    defaultValue: translate(
                      `apiErrorMessages.${ERROR_MESSAGES.UNKNOWN}`
                    ),
                  })}
                </Text>
              )}

              <Flex justify='center' gap='xs'>
                <Text size='sm'>{translate('forms.signup.loginPrompt')}</Text>
                <Text
                  size='sm'
                  component={Link}
                  to='/login'
                  c={themedColor('blue', 'blue.4')}
                  style={{ cursor: 'pointer', textDecoration: 'underline' }}
                >
                  {translate('forms.signup.loginLink')}
                </Text>
              </Flex>
            </Stack>
          </form>
        </Stack>
      </Card>
    </Flex>
  );
};

export default SignUp;
