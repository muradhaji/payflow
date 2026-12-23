import { useEffect, useId, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Controller,
  useFieldArray,
  useForm,
  useWatch,
  type FieldError,
  type Resolver,
} from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import dayjs from 'dayjs';

import {
  Button,
  Card,
  Group,
  NumberInput,
  Stack,
  Text,
  TextInput,
  Title,
} from '@mantine/core';

import { sumAmounts, toMinorUnits, VALIDATION } from '@payflow/schemas';

import type {
  InstallmentFormValues,
  MonthlyPaymentFormValues,
} from '../../../types/installment';
import { useFormatAmount } from '../../../utils/formatAmount';

import AmountInput from '../../common/Amount/AmountInput';
import FormMessage from '../../common/FormMessage/FormMessage';
import LabelPicker from '../../labels/LabelPicker';
import DateInput from './DateInput';

import classes from './InstallmentForm.module.css';

export interface ScheduleInput {
  amount: number;
  monthCount: number;
  startDate: string;
}

interface InstallmentFormProps {
  title: string;
  defaultValues: Partial<InstallmentFormValues>;
  resolver: Resolver<InstallmentFormValues>;
  /**
   * The schedule for a new total, number of months or first date. Keep it
   * stable (useCallback): a new function rebuilds the schedule.
   */
  buildPayments: (input: ScheduleInput) => MonthlyPaymentFormValues[];
  /** While one of those is empty: keep the payments, or show none. */
  keepWhileIncomplete?: boolean;
  /** Edit: the first date and the paid months can't be changed. */
  isEdit?: boolean;
  onSave: (values: InstallmentFormValues) => Promise<void>;
  saving: boolean;
  cancelTo: string;
}

/** The form of the Add and Edit pages (spec 016). */
const InstallmentForm = ({
  title,
  defaultValues,
  resolver,
  buildPayments,
  keepWhileIncomplete = false,
  isEdit = false,
  onSave,
  saving,
  cancelTo,
}: InstallmentFormProps) => {
  const { t } = useTranslation();
  const formatAmount = useFormatAmount();
  const labelsId = useId();
  const sumErrorRef = useRef<HTMLParagraphElement>(null);

  const {
    control,
    register,
    handleSubmit,
    getValues,
    trigger,
    formState: { errors },
  } = useForm<InstallmentFormValues>({ defaultValues, resolver });
  const { fields, replace } = useFieldArray({
    control,
    name: 'monthlyPayments',
  });

  const [amount, monthCount, startDate, payments = []] = useWatch({
    control,
    name: ['amount', 'monthCount', 'startDate', 'monthlyPayments'],
  });

  useEffect(() => {
    const isComplete = amount && monthCount && startDate;
    if (!isComplete && keepWhileIncomplete) return;

    const next = isComplete
      ? buildPayments({ amount, monthCount, startDate })
      : [];
    if (JSON.stringify(next) !== JSON.stringify(getValues('monthlyPayments'))) {
      replace(next);
    }
  }, [
    amount,
    monthCount,
    startDate,
    buildPayments,
    keepWhileIncomplete,
    getValues,
    replace,
  ]);

  // Edit: fewer months than are paid shows its error at once.
  const paidCount = payments.filter((p) => p.paid).length;
  useEffect(() => {
    if (paidCount > 0) trigger('monthCount');
  }, [monthCount, paidCount, trigger]);

  const sum = sumAmounts(payments.map((p) => p.amount || 0));
  const isSumWrong =
    payments.length > 0 &&
    !errors.monthCount &&
    toMinorUnits(sum) !== toMinorUnits(amount || 0);

  const showSumError = () =>
    sumErrorRef.current?.scrollIntoView({ block: 'center' });

  const errorText = (error?: FieldError, params?: Record<string, unknown>) =>
    error?.message &&
    t(`forms.installment.errors.form.${error.message}`, params);

  return (
    <form
      noValidate
      className={classes.form}
      onSubmit={handleSubmit(onSave, (errors) => {
        // Field errors show at their fields, and the first one gets focus.
        if (Object.keys(errors).join() === 'monthlyPayments') showSumError();
      })}
    >
      <Title order={1}>{title}</Title>

      <div className={classes.panels}>
        <Card p={{ base: 'lg', sm: 'xl' }}>
          <Stack gap={18}>
            <TextInput
              {...register('title')}
              label={t('forms.installment.fields.title.label')}
              placeholder={t('forms.installment.fields.title.placeholder')}
              size='md'
              error={errorText(errors.title)}
            />

            <div role='group' aria-labelledby={labelsId}>
              <Text id={labelsId} fw={600} pb={8}>
                {t('components.labels.title')}{' '}
                <Text span c='dimmed' fw={400}>
                  {t('components.labels.picker.optional')}
                </Text>
              </Text>
              <Controller
                control={control}
                name='labels'
                render={({ field: { value, onChange } }) => (
                  <LabelPicker
                    manageInNewTab
                    value={value ?? []}
                    onChange={onChange}
                  />
                )}
              />
            </div>

            <Controller
              control={control}
              name='amount'
              render={({ field: { value, ...field } }) => (
                <AmountInput
                  {...field}
                  value={value ?? ''}
                  label={t('forms.installment.fields.amount.label')}
                  placeholder={t('forms.installment.fields.amount.placeholder')}
                  error={errorText(errors.amount)}
                />
              )}
            />

            <Controller
              control={control}
              name='startDate'
              render={({ field }) => (
                <DateInput
                  {...field}
                  disabled={isEdit}
                  label={t('forms.installment.fields.startDate.label')}
                  placeholder={t(
                    'forms.installment.fields.startDate.placeholder'
                  )}
                  error={errorText(errors.startDate)}
                />
              )}
            />

            <Controller
              control={control}
              name='monthCount'
              render={({ field }) => (
                <NumberInput
                  {...field}
                  label={t('forms.installment.fields.monthCount.label')}
                  placeholder={t(
                    'forms.installment.fields.monthCount.placeholder'
                  )}
                  error={errorText(errors.monthCount, {
                    count: Math.max(
                      VALIDATION.INSTALLMENT.MONTH_COUNT_MIN,
                      paidCount
                    ),
                  })}
                  allowNegative={false}
                  allowDecimal={false}
                  inputMode='numeric'
                  hideControls
                  size='md'
                />
              )}
            />

            <Group gap={10}>
              <Button type='submit' flex={1} loading={saving}>
                {t('buttons.installment.save.label')}
              </Button>
              <Button component={Link} to={cancelTo} variant='soft'>
                {t('buttons.installment.cancel.label')}
              </Button>
            </Group>
          </Stack>
        </Card>

        <Card p={{ base: 'lg', sm: 'xl' }} component='section'>
          <div className={classes.paymentsHeader}>
            <Title order={2}>
              {t('forms.installment.fields.monthlyPayments.label')}
            </Title>
            {payments.length > 0 && (
              <strong>{formatAmount(amount || 0)}</strong>
            )}
          </div>

          {isSumWrong && (
            <div className={classes.sumError}>
              <FormMessage ref={sumErrorRef}>
                {t('forms.installment.wrongSum', {
                  sum: formatAmount(sum),
                  amount: formatAmount(amount || 0),
                })}
              </FormMessage>
            </div>
          )}

          {fields.length === 0 && (
            <Text c='dimmed'>
              {t('forms.installment.fields.monthlyPayments.empty.title')}
            </Text>
          )}

          <Stack gap={8}>
            {fields.map((payment, index) => (
              <div key={payment.id} className={classes.payment}>
                <Controller
                  control={control}
                  name={`monthlyPayments.${index}.date`}
                  render={({ field }) => (
                    <DateInput
                      {...field}
                      disabled={payment.paid}
                      aria-label={t(
                        'forms.installment.fields.monthlyPayments.date.label',
                        { number: index + 1 }
                      )}
                      minDate={dayjs(payment.date).startOf('month').toDate()}
                      maxDate={dayjs(payment.date).endOf('month').toDate()}
                      error={errorText(errors.monthlyPayments?.[index]?.date)}
                    />
                  )}
                />
                <Controller
                  control={control}
                  name={`monthlyPayments.${index}.amount`}
                  render={({ field }) => (
                    <AmountInput
                      {...field}
                      plain
                      disabled={payment.paid}
                      aria-label={t(
                        'forms.installment.fields.monthlyPayments.amount.label',
                        { number: index + 1 }
                      )}
                      placeholder={t(
                        'forms.installment.fields.monthlyPayments.amount.placeholder'
                      )}
                      error={errorText(errors.monthlyPayments?.[index]?.amount)}
                    />
                  )}
                />
              </div>
            ))}
          </Stack>

          {isEdit && (
            <Text size='sm' c='dimmed' mt='md'>
              {t('forms.installment.locked')}
            </Text>
          )}
        </Card>
      </div>
    </form>
  );
};

export default InstallmentForm;
