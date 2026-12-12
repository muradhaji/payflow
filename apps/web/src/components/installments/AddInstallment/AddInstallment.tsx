import { useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import {
  useForm,
  useFieldArray,
  Controller,
  type FieldError,
  type FieldErrors,
} from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import dayjs from 'dayjs';
import { DatePickerInput } from '@mantine/dates';

import {
  Button,
  Card,
  LoadingOverlay,
  NumberInput,
  TextInput,
  Paper,
  Grid,
  Stack,
  Text,
  Box,
} from '@mantine/core';

import { IconCheck, IconX } from '@tabler/icons-react';

import { useTranslation } from 'react-i18next';
import { showNotification } from '@mantine/notifications';

import { useCreateInstallmentMutation } from '../../../api/client';
import utilStyles from '../../../styles/utils.module.css';

import AmountInput from '../../common/Amount/AmountInput';
import PageHeader from '../../common/PageHeader/PageHeader';

import { useCurrency } from '../../../hooks/useCurrency';
import { useFormatAmount } from '../../../utils/formatAmount';
import { DATE_FORMATS } from '../../../constants/format';
import {
  hasCents,
  installmentSchema,
  VALIDATION,
  sumAmounts,
  buildSchedule,
} from '@payflow/schemas';
import type {
  InstallmentFormValues,
  MonthlyPaymentFormValues,
} from '../../../types/installment';

const AddInstallment = () => {
  const navigate = useNavigate();

  const [createInstallment, { isLoading: loading }] =
    useCreateInstallmentMutation();

  const { t } = useTranslation();
  const formatAmount = useFormatAmount();
  const currency = useCurrency();
  // Only a currency without cents splits differently, so changing between
  // the others keeps the amounts typed so far.
  const splitCurrency = hasCents(currency) ? undefined : currency;

  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors },
  } = useForm<InstallmentFormValues>({
    reValidateMode: 'onChange',
    defaultValues: {
      startDate: dayjs()
        .add(1, 'month')
        .startOf('month')
        .format(DATE_FORMATS.START_DATE),
      monthCount: 1,
      monthlyPayments: [],
    },
    resolver: zodResolver(installmentSchema),
  });

  const { fields, replace } = useFieldArray({
    control,
    name: 'monthlyPayments',
  });

  const amount = watch('amount');
  const monthCount = watch('monthCount');
  const startDate = watch('startDate');
  const monthlyPayments = watch('monthlyPayments');

  const generateMonthlyPayments =
    useCallback((): MonthlyPaymentFormValues[] => {
      if (!amount || !monthCount || !startDate) return [];

      return buildSchedule(amount, monthCount, startDate, splitCurrency);
    }, [amount, monthCount, startDate, splitCurrency]);

  useEffect(() => {
    replace(generateMonthlyPayments());
  }, [amount, monthCount, startDate, replace, generateMonthlyPayments]);

  const onFormSubmit = async (data: InstallmentFormValues): Promise<void> => {
    try {
      const result = await createInstallment(data);

      if (result.data) {
        showNotification({
          message: t('notifications.api.installment.add.success'),
          color: 'var(--pf-accent)',
          icon: <IconCheck />,
        });
        navigate(`/payments/details/${result.data._id}`);
      } else {
        showNotification({
          message: t('notifications.api.installment.add.error'),
          color: 'danger',
          icon: <IconX />,
        });
        console.error(result.error);
      }
    } catch (error) {
      showNotification({
        message: t('notifications.api.installment.add.error'),
        color: 'danger',
        icon: <IconX />,
      });
      console.error(error);
    }
  };

  const onFormError = (errors: FieldErrors<InstallmentFormValues>) => {
    if (errors.monthlyPayments?.root) {
      showNotification({
        message: t(
          `forms.installment.errors.form.${errors.monthlyPayments?.root.message}`,
          {
            sum: formatAmount(sumAmounts(monthlyPayments.map((p) => p.amount))),
            amount: formatAmount(amount),
          }
        ),
        color: 'danger',
        icon: <IconX />,
      });
    }
  };

  const getErrorMessage = (
    error?: FieldError,
    translateParams?: Record<string, unknown>
  ) => {
    if (!error?.message) return undefined;

    return t(`forms.installment.errors.form.${error.message}`, translateParams);
  };

  return (
    <Stack gap='md'>
      <PageHeader
        title={t('components.installments.add.pageTitle')}
        breadcrumbs={[
          { label: t('breadcrumbs.payments'), to: '/payments/all' },
          {
            label: t('breadcrumbs.addPayment'),
            to: '/payments/add',
            active: true,
          },
        ]}
        actions={
          <Button type='submit' form='add-payment-form' loading={loading}>
            {t('buttons.installment.add.label')}
          </Button>
        }
      />

      <Box pos='relative' maw={900} mx='auto' w='100%'>
        <LoadingOverlay
          visible={loading}
          loaderProps={{ children: <></> }}
          className={utilStyles.radiusMd}
        />
        <Card
          component='form'
          id='add-payment-form'
          onSubmit={handleSubmit(onFormSubmit, onFormError)}
          p={{ base: 'lg', sm: 'xl' }}
        >
          <Grid>
            <Grid.Col span={{ base: 12, md: 6 }}>
              <Stack gap='md'>
                <Box>
                  <Text size='sm' fw={500} mb={4}>
                    {t('forms.installment.fields.title.label')}
                  </Text>

                  <TextInput
                    id='name'
                    placeholder={t(
                      'forms.installment.fields.title.placeholder'
                    )}
                    {...register('title')}
                    size='md'
                    error={getErrorMessage(errors.title)}
                  />
                </Box>

                <Box>
                  <Text size='sm' fw={500} mb={4}>
                    {t('forms.installment.fields.amount.label')}
                  </Text>

                  <Controller
                    control={control}
                    name='amount'
                    render={({ field }) => (
                      <AmountInput
                        id='totalAmount'
                        placeholder={t(
                          'forms.installment.fields.amount.placeholder'
                        )}
                        value={field.value}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                        error={getErrorMessage(errors.amount)}
                      />
                    )}
                  />
                </Box>

                <Box>
                  <Text size='sm' fw={500} mb={4}>
                    {t('forms.installment.fields.startDate.label')}
                  </Text>
                  <Controller
                    control={control}
                    name='startDate'
                    render={({ field }) => (
                      <DatePickerInput
                        value={
                          field.value
                            ? dayjs(
                                field.value,
                                DATE_FORMATS.START_DATE
                              ).toDate()
                            : null
                        }
                        onChange={(date) =>
                          field.onChange(
                            date
                              ? dayjs(date).format(DATE_FORMATS.START_DATE)
                              : ''
                          )
                        }
                        valueFormat={DATE_FORMATS.START_DATE_SHOW}
                        placeholder={t(
                          'forms.installment.fields.startDate.placeholder'
                        )}
                        id='startDate'
                        size='md'
                        error={getErrorMessage(errors.startDate)}
                      />
                    )}
                  />
                </Box>

                <Box>
                  <Text size='sm' fw={500} mb={4}>
                    {t('forms.installment.fields.monthCount.label')}
                  </Text>

                  <Controller
                    control={control}
                    name='monthCount'
                    render={({ field }) => (
                      <NumberInput
                        id='monthCount'
                        placeholder={t(
                          'forms.installment.fields.monthCount.placeholder'
                        )}
                        value={field.value}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                        hideControls
                        error={getErrorMessage(errors.monthCount, {
                          count: VALIDATION.INSTALLMENT.MONTH_COUNT_MIN,
                        })}
                        allowNegative={false}
                        allowDecimal={false}
                        size='md'
                      />
                    )}
                  />
                </Box>
              </Stack>
            </Grid.Col>
            <Grid.Col span={{ base: 12, md: 6 }}>
              {fields.length > 0 ? (
                <Paper p='md' radius='lg' bg='var(--pf-inner)'>
                  <Text size='sm' fw={600} mb='sm'>
                    {t('forms.installment.fields.monthlyPayments.label')}
                  </Text>
                  <Stack gap='sm'>
                    {fields.map((field, index) => (
                      <Grid key={field.id} gutter='xs' align='top'>
                        <Grid.Col span={'content'}>
                          <Controller
                            control={control}
                            name={`monthlyPayments.${index}.date`}
                            render={({ field }) => (
                              <DatePickerInput
                                placeholder={t(
                                  'forms.installment.fields.monthlyPayments.date.placeholder'
                                )}
                                value={
                                  field.value
                                    ? dayjs(
                                        field.value,
                                        DATE_FORMATS.START_DATE
                                      ).toDate()
                                    : null
                                }
                                onChange={(date) =>
                                  field.onChange(
                                    date
                                      ? dayjs(date).format(
                                          DATE_FORMATS.START_DATE
                                        )
                                      : ''
                                  )
                                }
                                minDate={dayjs(field.value)
                                  .startOf('month')
                                  .toDate()}
                                maxDate={dayjs(field.value)
                                  .endOf('month')
                                  .toDate()}
                                valueFormat={DATE_FORMATS.START_DATE_SHOW}
                                error={getErrorMessage(
                                  errors.monthlyPayments?.[index]?.date
                                )}
                                className={utilStyles.noWrap}
                                size='md'
                              />
                            )}
                          />
                        </Grid.Col>

                        <Grid.Col span={'auto'}>
                          <Controller
                            control={control}
                            name={`monthlyPayments.${index}.amount`}
                            render={({ field }) => (
                              <AmountInput
                                value={field.value}
                                onChange={field.onChange}
                                onBlur={field.onBlur}
                                placeholder={t(
                                  'forms.installment.fields.monthlyPayments.amount.placeholder'
                                )}
                                error={getErrorMessage(
                                  errors.monthlyPayments?.[index]?.amount
                                )}
                              />
                            )}
                          />
                        </Grid.Col>
                      </Grid>
                    ))}
                  </Stack>
                </Paper>
              ) : (
                <Text c='dimmed' ta='center' my='xl'>
                  {t('forms.installment.fields.monthlyPayments.empty.title')}
                </Text>
              )}
            </Grid.Col>
          </Grid>
        </Card>
      </Box>
    </Stack>
  );
};

export default AddInstallment;
