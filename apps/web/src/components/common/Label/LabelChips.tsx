import type { ReactNode } from 'react';

import { useGetLabelsQuery } from '../../../api/client';

import LabelChip from './LabelChip';

import classes from './Label.module.css';

interface LabelChipsProps {
  /** Ids of labels; one that no longer exists is left out. */
  ids: string[];
  /** In front of the labels, on the same line if there is room. */
  children: ReactNode;
}

/** An installment's note with its labels. */
const LabelChips = ({ ids, children }: LabelChipsProps) => {
  const { data: labels = [] } = useGetLabelsQuery();

  return (
    <span className={classes.chips}>
      {children}
      {ids.map((id) => {
        const label = labels.find(({ _id }) => _id === id);
        return (
          label && <LabelChip key={id} name={label.name} color={label.color} />
        );
      })}
    </span>
  );
};

export default LabelChips;
