import { useSearchParams } from 'react-router-dom';

import type { Installment, Label } from '@payflow/schemas';

const PARAM = 'labels';

/** In place of a label's id: installments without a label. */
export const NO_LABEL = 'none';

const read = (params: URLSearchParams): string[] =>
  (params.get(PARAM) ?? '').split(',').filter(Boolean);

/** The address of the unpaid payments with this label (or NO_LABEL). */
export const labelPath = (id: string) => `/payments/remaining?${PARAM}=${id}`;

// Only known labels count: installments may still name one that was deleted.
const known = (ids: string[], labels: Label[]) =>
  ids.filter((id) => labels.some(({ _id }) => _id === id));

/**
 * The label filter of the Payments page, kept in the address
 * (?labels=<id>,none) like the month. An installment matches with any of the
 * chosen labels (spec 021).
 */
export const useLabelFilter = (labels: Label[]) => {
  const [params, setParams] = useSearchParams();

  const ids = read(params);
  const selected = [
    ...known(ids, labels),
    ...(ids.includes(NO_LABEL) ? [NO_LABEL] : []),
  ];

  const select = (next: string[]) =>
    setParams((current) => {
      const changed = new URLSearchParams(current);
      if (next.length > 0) changed.set(PARAM, next.join(','));
      else changed.delete(PARAM);
      return changed;
    });

  return {
    selected,
    toggle: (id: string) =>
      select(
        selected.includes(id)
          ? selected.filter((other) => other !== id)
          : [...selected, id]
      ),
    clear: () => select([]),
    matches: (installment: Installment) => {
      if (selected.length === 0) return true;
      const own = known(installment.labels, labels);
      return own.length === 0
        ? selected.includes(NO_LABEL)
        : own.some((id) => selected.includes(id));
    },
  };
};

/** Adds the filter of the current address to another Payments address. */
export const useKeepLabelFilter = () => {
  const [params] = useSearchParams();
  const ids = read(params).join(',');

  return (path: string) =>
    ids ? `${path}${path.includes('?') ? '&' : '?'}${PARAM}=${ids}` : path;
};
