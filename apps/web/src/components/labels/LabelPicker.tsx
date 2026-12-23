import {
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import {
  Anchor,
  Button,
  Loader,
  Text,
  TextInput,
  UnstyledButton,
} from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { IconCheck, IconPlus, IconX } from '@tabler/icons-react';

import {
  labelNameKey,
  randomLabelColor,
  VALIDATION,
  type Label,
} from '@payflow/schemas';

import {
  useCreateLabelMutation,
  useGetLabelsQuery,
  type ApiError,
} from '../../api/client';
import { apiErrorMessage } from '../../utils/apiError';

import LabelChip from '../common/Label/LabelChip';
import LabelDot from '../common/Label/LabelDot';

import classes from './LabelPicker.module.css';

interface LabelPickerProps {
  /** In front of the chips. */
  heading?: ReactNode;
  /** Ids of the chosen labels. */
  value: string[];
  onChange: (ids: string[]) => void;
  /** While a change is being saved. */
  disabled?: boolean;
  /** Shown instead of the chips when no label is chosen. */
  emptyText?: string;
  /** Inside a form: leaving the page would lose what was typed. */
  manageInNewTab?: boolean;
}

/**
 * The labels of an installment: remove, find, add, or create one. A label
 * created here gets a random color and is saved at once (spec 021).
 */
const LabelPicker = ({
  heading,
  value,
  onChange,
  disabled = false,
  emptyText,
  manageInNewTab = false,
}: LabelPickerProps) => {
  const { t } = useTranslation();
  const { data: labels, refetch } = useGetLabelsQuery();
  const [createLabel, { isLoading: creating }] = useCreateLabelMutation();

  const [opened, setOpened] = useState(false);
  const [query, setQuery] = useState('');
  const panelId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);

  const all = labels ?? [];
  // Ids without a label (deleted on another device) are left out.
  const chosen = value
    .map((id) => all.find((label) => label._id === id))
    .filter((label): label is Label => label !== undefined);
  const chosenIds = chosen.map(({ _id }) => _id);

  const name = query.trim();
  const key = labelNameKey(query);
  const found = all.filter((label) => labelNameKey(label.name).includes(key));
  const exact = all.find((label) => labelNameKey(label.name) === key);
  const canCreate = name !== '' && !exact;
  const busy = disabled || creating;

  const add = (id: string) => onChange([...chosenIds, id]);
  const remove = (id: string) => onChange(chosenIds.filter((i) => i !== id));

  const open = () => {
    setQuery('');
    setOpened(true);
    // Labels may have changed in another tab.
    refetch();
  };

  const close = () => {
    setOpened(false);
    toggleRef.current?.focus();
  };

  const create = async () => {
    const result = await createLabel({ name, color: randomLabelColor() });

    if (result.data) {
      setQuery('');
      add(result.data._id);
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

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Enter') return;
    // Inside a form Enter would save the installment.
    event.preventDefault();
    if (busy) return;
    if (canCreate) create();
    else if (exact && !chosenIds.includes(exact._id)) {
      setQuery('');
      add(exact._id);
    }
  };

  return (
    <>
      <div className={classes.chips}>
        {heading}
        {chosen.map(({ _id, name, color }) => (
          <LabelChip
            key={_id}
            name={name}
            color={color}
            remove={{
              label: t('components.labels.picker.remove', { name }),
              disabled: busy,
              onClick: () => remove(_id),
            }}
          />
        ))}
        {emptyText && labels && chosen.length === 0 && (
          <Text c='dimmed'>{emptyText}</Text>
        )}
        <UnstyledButton
          ref={toggleRef}
          className={classes.toggle}
          aria-expanded={opened}
          aria-controls={opened ? panelId : undefined}
          disabled={!labels}
          onClick={opened ? close : open}
        >
          <IconPlus size={18} aria-hidden />
          {t('components.labels.picker.add')}
        </UnstyledButton>
      </div>

      {opened && labels && (
        <div id={panelId} className={classes.panel}>
          <TextInput
            size='md'
            autoFocus
            autoComplete='off'
            maxLength={VALIDATION.LABEL.NAME_MAX_LENGTH}
            aria-label={t('components.labels.picker.search')}
            placeholder={t('components.labels.picker.search')}
            value={query}
            onChange={(event) => setQuery(event.currentTarget.value)}
            onKeyDown={handleKeyDown}
          />

          {found.length > 0 && (
            <div className={classes.options}>
              {found.map(({ _id, name, color }) => {
                const isChosen = chosenIds.includes(_id);
                return (
                  <UnstyledButton
                    key={_id}
                    className={classes.option}
                    aria-pressed={isChosen}
                    disabled={busy}
                    onClick={() => (isChosen ? remove(_id) : add(_id))}
                  >
                    <LabelDot color={color} size={12} />
                    <span className={classes.optionName}>{name}</span>
                    {isChosen && (
                      <IconCheck size={20} stroke={2.4} aria-hidden />
                    )}
                  </UnstyledButton>
                );
              })}
            </div>
          )}

          {canCreate && (
            <UnstyledButton
              className={classes.option}
              data-create
              disabled={busy}
              onClick={create}
            >
              {creating ? (
                <Loader size={18} />
              ) : (
                <IconPlus size={18} aria-hidden />
              )}
              <span className={classes.optionName}>
                {t('components.labels.picker.create', { name })}
              </span>
            </UnstyledButton>
          )}

          {all.length === 0 && !name && (
            <Text c='dimmed' px={12} py={10}>
              {t('components.labels.picker.empty')}
            </Text>
          )}

          <div className={classes.footer}>
            <Anchor
              component={Link}
              to='/labels'
              target={manageInNewTab ? '_blank' : undefined}
              className={classes.manage}
            >
              {t('components.labels.manage')}
            </Anchor>
            <Button
              variant='soft'
              size='sm'
              className={classes.done}
              onClick={close}
            >
              {t('components.labels.picker.done')}
            </Button>
          </div>
        </div>
      )}
    </>
  );
};

export default LabelPicker;
