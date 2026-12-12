import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';

import { PasswordInput, TextInput } from '@mantine/core';

import { ERROR_MESSAGES, signupSchema } from '@payflow/schemas';

import { useSignupMutation } from '../../api/client';

import AuthPage from './AuthPage';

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
  const { t } = useTranslation();
  const [signup, { isLoading, error }] = useSignupMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupFormInputs>({
    resolver: zodResolver(signupFormSchema),
    defaultValues: { username: '', password: '', confirmPassword: '' },
  });

  const errorText = (code?: string) =>
    code && t(`forms.signup.errors.form.${code}`);

  return (
    <AuthPage
      title={t('forms.signup.title')}
      submitLabel={t('buttons.signup.label')}
      other={{
        prompt: t('forms.signup.loginPrompt'),
        label: t('forms.signup.loginLink'),
        to: '/login',
      }}
      error={error}
      loading={isLoading}
      // A successful sign-up stores the user, and AuthPage opens the dashboard.
      onSubmit={handleSubmit(async (data) => {
        await signup(data);
      })}
    >
      <TextInput
        {...register('username')}
        autoComplete='username'
        autoCapitalize='none'
        label={t('forms.signup.fields.username.label')}
        placeholder={t('forms.signup.fields.username.placeholder')}
        error={errorText(errors.username?.message)}
        disabled={isLoading}
        size='md'
      />
      <PasswordInput
        {...register('password')}
        autoComplete='new-password'
        label={t('forms.signup.fields.password.label')}
        placeholder={t('forms.signup.fields.password.placeholder')}
        error={errorText(errors.password?.message)}
        disabled={isLoading}
        size='md'
      />
      <PasswordInput
        {...register('confirmPassword')}
        autoComplete='new-password'
        label={t('forms.signup.fields.confirmPassword.label')}
        placeholder={t('forms.signup.fields.confirmPassword.placeholder')}
        error={errorText(errors.confirmPassword?.message)}
        disabled={isLoading}
        size='md'
      />
    </AuthPage>
  );
};

export default SignUp;
