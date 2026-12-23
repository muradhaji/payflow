import { useId } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { UnstyledButton } from '@mantine/core';

import type { Label } from '@payflow/schemas';

import LabelDot from '../common/Label/LabelDot';
import { labelStyle } from '../common/Label/labelStyle';
import { NO_LABEL } from './useLabelFilter';

import classes from './LabelFilter.module.css';

interface LabelFilterProps {
  labels: Label[];
  /** Ids of the chosen labels, and NO_LABEL. */
  selected: string[];
  onToggle: (id: string) => void;
  onClear: () => void;
}

/** Which labels the Payments page shows; scrolls sideways on phones. */
const LabelFilter = ({
  labels,
  selected,
  onToggle,
  onClear,
}: LabelFilterProps) => {
  const { t } = useTranslation();
  const titleId = useId();

  return (
    <div className={classes.scroll}>
      <div role='group' aria-labelledby={titleId} className={classes.row}>
        <span id={titleId} className={classes.title}>
          {t('components.labels.title')}
        </span>
        {labels.map(({ _id, name, color }) => (
          <UnstyledButton
            key={_id}
            className={classes.option}
            style={labelStyle(color)}
            data-label
            aria-pressed={selected.includes(_id)}
            onClick={() => onToggle(_id)}
          >
            <LabelDot color={color} size={10} />
            {name}
          </UnstyledButton>
        ))}
        <UnstyledButton
          className={classes.option}
          aria-pressed={selected.includes(NO_LABEL)}
          onClick={() => onToggle(NO_LABEL)}
        >
          <span aria-hidden className={classes.noDot} />
          {t('components.labels.noLabel')}
        </UnstyledButton>
        {selected.length > 0 && (
          <UnstyledButton className={classes.clear} onClick={onClear}>
            {t('buttons.selectAll.clear')}
          </UnstyledButton>
        )}
        <Link to='/labels' className={classes.manage}>
          {t('components.labels.manage')}
        </Link>
      </div>
    </div>
  );
};

export default LabelFilter;
