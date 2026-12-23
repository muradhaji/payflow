import { useTranslation } from 'react-i18next';

import { ActionIcon, Button, Card, Text, Title } from '@mantine/core';
import { IconTrash } from '@tabler/icons-react';

import type { Label } from '@payflow/schemas';

import LabelDot from '../common/Label/LabelDot';

import classes from './Labels.module.css';

interface LabelListProps {
  labels: Label[];
  usedBy: (label: Label) => number;
  /** The label open in the form. */
  editingId?: string;
  onEdit: (label: Label) => void;
  onDelete: (label: Label) => void;
}

const LabelList = ({
  labels,
  usedBy,
  editingId,
  onEdit,
  onDelete,
}: LabelListProps) => {
  const { t } = useTranslation();

  const usage = (count: number) =>
    count
      ? t('components.labels.list.usedBy', { count })
      : t('components.labels.list.notUsed');

  return (
    <Card component='section' p={18}>
      <div className={classes.listHeader}>
        <Title order={2}>{t('components.labels.list.title')}</Title>
        {labels.length > 0 && (
          <Text c='dimmed'>
            {t('components.labels.list.count', { count: labels.length })}
          </Text>
        )}
      </div>

      {labels.length === 0 ? (
        <Text c='dimmed' px={8} py={12}>
          {t('components.labels.list.empty')}
        </Text>
      ) : (
        <ul className={classes.list}>
          {labels.map((label) => (
            <li
              key={label._id}
              className={classes.row}
              data-editing={label._id === editingId}
            >
              <LabelDot color={label.color} size={14} />
              <div className={classes.rowText}>
                <strong className={classes.rowName}>{label.name}</strong>
                <Text size='sm' c='dimmed'>
                  {usage(usedBy(label))}
                </Text>
              </div>
              <Button
                variant='soft'
                size='sm'
                className={classes.edit}
                aria-label={t('components.labels.list.edit', {
                  name: label.name,
                })}
                onClick={() => onEdit(label)}
              >
                {t('buttons.installment.edit.label')}
              </Button>
              <ActionIcon
                variant='subtle'
                color='danger'
                size='sm'
                aria-label={t('components.labels.list.delete', {
                  name: label.name,
                })}
                onClick={() => onDelete(label)}
              >
                <IconTrash size={20} />
              </ActionIcon>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
};

export default LabelList;
