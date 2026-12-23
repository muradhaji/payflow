import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button, Skeleton, Stack, Text, Title } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { IconCheck, IconPlus, IconX } from '@tabler/icons-react';

import { ERROR_MESSAGES, type Label } from '@payflow/schemas';

import {
  useDeleteLabelMutation,
  useGetInstallmentsQuery,
  useGetLabelsQuery,
  type ApiError,
} from '../../api/client';
import { apiErrorMessage } from '../../utils/apiError';

import ConfirmDeleteModal from '../common/ConfirmDeleteModal/ConfirmDeleteModal';
import EmptyState from '../common/EmptyState/EmptyState';
import LabelForm from './LabelForm';
import LabelList from './LabelList';

import classes from './Labels.module.css';

/** The labels of the account: add, change and delete them (spec 021). */
const LabelsPage = () => {
  const { t } = useTranslation();
  const labelsQuery = useGetLabelsQuery();
  // For how many installments use each label.
  const installmentsQuery = useGetInstallmentsQuery();
  const [deleteLabel, { isLoading: deleting }] = useDeleteLabelMutation();

  // What the form is open for. With null it is a new label on wide screens,
  // where the form is always there, and closed on phones.
  const [target, setTarget] = useState<'new' | Label | null>(null);
  // Every save starts an empty form.
  const [savedCount, setSavedCount] = useState(0);
  const [toDelete, setToDelete] = useState<Label | null>(null);
  const [deleteOpened, setDeleteOpened] = useState(false);

  const labels = labelsQuery.data;
  const installments = installmentsQuery.data;
  const usedBy = (label: Label) =>
    installments?.filter((i) => i.labels.includes(label._id)).length ?? 0;

  const editing = target === 'new' ? null : target;

  const handleDelete = async () => {
    if (!toDelete) return;

    const result = await deleteLabel(toDelete._id);
    const code = (result.error as ApiError | undefined)?.code;

    // Already deleted on another device: the same result for the user.
    if (!result.error || code === ERROR_MESSAGES.LABEL.LABEL_NOT_FOUND) {
      showNotification({
        message: t('notifications.api.label.delete.success'),
        color: 'var(--pf-accent)',
        icon: <IconCheck />,
      });
      setDeleteOpened(false);
      if (editing?._id === toDelete._id) setTarget(null);
      return;
    }

    showNotification({
      message: apiErrorMessage(
        t,
        code,
        t('notifications.api.label.delete.error')
      ),
      color: 'danger',
      icon: <IconX />,
    });
  };

  const renderContent = () => {
    if (labelsQuery.isLoading || installmentsQuery.isLoading) {
      return <Skeleton h={420} radius='xl' />;
    }
    if (!labels || !installments) {
      return <EmptyState title={t('components.labels.loadError')} />;
    }

    return (
      <div className={classes.columns}>
        <LabelList
          labels={labels}
          usedBy={usedBy}
          editingId={editing?._id}
          onEdit={setTarget}
          onDelete={(label) => {
            setToDelete(label);
            setDeleteOpened(true);
          }}
        />
        <div className={classes.formPlace} data-open={target !== null}>
          <LabelForm
            key={`${editing?._id ?? target} ${savedCount}`}
            label={editing}
            labels={labels}
            autoFocus={target !== null}
            onSaved={() => {
              setTarget(null);
              setSavedCount((count) => count + 1);
            }}
            onCancel={target ? () => setTarget(null) : undefined}
          />
        </div>
      </div>
    );
  };

  const deleteCount = toDelete ? usedBy(toDelete) : 0;

  return (
    <Stack gap='md'>
      <div className={classes.header}>
        <div>
          <Title order={1}>{t('components.labels.title')}</Title>
          <Text c='dimmed' maw='36em' mt={8}>
            {t('components.labels.description')}
          </Text>
        </div>
        {target === null && (
          <Button
            className={classes.newButton}
            leftSection={<IconPlus size={18} aria-hidden />}
            onClick={() => setTarget('new')}
          >
            {t('components.labels.form.new')}
          </Button>
        )}
      </div>

      {renderContent()}

      <ConfirmDeleteModal
        opened={deleteOpened}
        title={t('modals.label.delete.title', { name: toDelete?.name ?? '' })}
        message={
          deleteCount
            ? t('modals.label.delete.used', { count: deleteCount })
            : t('modals.label.delete.notUsed')
        }
        onClose={() => setDeleteOpened(false)}
        onConfirm={handleDelete}
        confirmLoading={deleting}
      />
    </Stack>
  );
};

export default LabelsPage;
