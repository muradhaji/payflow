import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';

import { Button, Card, Group, Text, TextInput, Title } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { IconArrowsShuffle, IconCheck, IconX } from '@tabler/icons-react';

import {
  ERROR_MESSAGES,
  isPredefinedLabelColor,
  LABEL_COLOR_NAMES,
  LABEL_COLORS,
  labelNameKey,
  randomLabelColor,
  VALIDATION,
  type Label,
} from '@payflow/schemas';

import {
  useCreateLabelMutation,
  useUpdateLabelMutation,
  type ApiError,
} from '../../api/client';
import { apiErrorMessage } from '../../utils/apiError';

import LabelChip from '../common/Label/LabelChip';
import ColorSwatch from './ColorSwatch';

import classes from './Labels.module.css';

// A new label starts with the first predefined color that no label has.
const nextColor = (labels: Label[]): string => {
  const codes = LABEL_COLOR_NAMES.map((name) => LABEL_COLORS[name].code);
  return (
    codes.find((code) => !labels.some(({ color }) => color === code)) ??
    codes[labels.length % codes.length]
  );
};

interface LabelFormProps {
  /** The label to change, or null for a new one. */
  label: Label | null;
  labels: Label[];
  autoFocus: boolean;
  onSaved: () => void;
  /** Left out where the form can't be closed. */
  onCancel?: () => void;
}

const LabelForm = ({
  label,
  labels,
  autoFocus,
  onSaved,
  onCancel,
}: LabelFormProps) => {
  const { t } = useTranslation();
  const [createLabel, { isLoading: creating }] = useCreateLabelMutation();
  const [updateLabel, { isLoading: updating }] = useUpdateLabelMutation();

  const [name, setName] = useState(label?.name ?? '');
  // The one random color, shown before the predefined ones. Another click on
  // Random replaces it, so there is never a second one.
  const [random, setRandom] = useState(
    label && !isPredefinedLabelColor(label.color) ? label.color : null
  );
  const [chosen, setChosen] = useState(label?.color ?? null);
  const color = chosen ?? nextColor(labels);

  const trimmed = name.trim();
  const key = labelNameKey(name);
  const error = labels.some(
    (other) => other._id !== label?._id && labelNameKey(other.name) === key
  )
    ? ERROR_MESSAGES.LABEL.LABEL_EXISTS
    : trimmed.length > VALIDATION.LABEL.NAME_MAX_LENGTH
      ? ERROR_MESSAGES.LABEL.LABEL_NAME_MAX_LENGTH
      : null;

  const handleRandom = () => {
    const code = randomLabelColor();
    setRandom(code);
    setChosen(code);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!trimmed || error) return;

    const body = { name: trimmed, color };
    const result = label
      ? await updateLabel({ id: label._id, body })
      : await createLabel(body);

    if (result.data) {
      showNotification({
        message: t(`notifications.api.label.${label ? 'edit' : 'add'}.success`),
        color: 'var(--pf-accent)',
        icon: <IconCheck />,
      });
      onSaved();
      return;
    }

    showNotification({
      message: apiErrorMessage(
        t,
        (result.error as ApiError).code,
        t('notifications.api.label.save.error')
      ),
      color: 'danger',
      icon: <IconX />,
    });
  };

  return (
    <Card
      component='form'
      noValidate
      p={{ base: 'lg', sm: 'xl' }}
      className={classes.form}
      onSubmit={handleSubmit}
    >
      <Title order={2}>
        {t(`components.labels.form.${label ? 'edit' : 'new'}`)}
      </Title>

      <TextInput
        size='md'
        autoComplete='off'
        // Opened by a button, so the next thing to do is typing the name.
        autoFocus={autoFocus}
        label={t('components.labels.form.name.label')}
        placeholder={t('components.labels.form.name.placeholder')}
        value={name}
        onChange={(event) => setName(event.currentTarget.value)}
        error={error && t(`apiErrorMessages.${error}`)}
      />

      <fieldset className={classes.colors}>
        <legend className={classes.legend}>
          {t('components.labels.form.color')}
        </legend>
        <div className={classes.swatches}>
          {random && (
            <ColorSwatch
              isRandom
              color={random}
              label={t('components.labels.form.randomColor')}
              selected={color === random}
              onSelect={() => setChosen(random)}
            />
          )}
          {LABEL_COLOR_NAMES.map((colorName) => {
            const { code } = LABEL_COLORS[colorName];
            return (
              <ColorSwatch
                key={code}
                color={code}
                label={t(`components.labels.colors.${colorName}`)}
                selected={color === code}
                onSelect={() => setChosen(code)}
              />
            );
          })}
        </div>
        <Button
          variant='soft'
          mt={12}
          h={44}
          px={16}
          leftSection={<IconArrowsShuffle size={20} aria-hidden />}
          onClick={handleRandom}
        >
          {t('components.labels.form.random')}
        </Button>
      </fieldset>

      <Group gap={12} wrap='nowrap'>
        <Text size='sm' c='dimmed'>
          {t('components.labels.form.preview')}
        </Text>
        <LabelChip
          name={trimmed || t('components.labels.form.sample')}
          color={color}
        />
      </Group>

      <Group gap={10}>
        <Button
          type='submit'
          flex={1}
          disabled={!trimmed || !!error}
          loading={creating || updating}
        >
          {t(`components.labels.form.${label ? 'save' : 'create'}`)}
        </Button>
        {onCancel && (
          <Button variant='soft' onClick={onCancel}>
            {t('buttons.installment.cancel.label')}
          </Button>
        )}
      </Group>
    </Card>
  );
};

export default LabelForm;
