/** Theme color of each payments view; overdue and this month stand out. */
export const FILTER_COLORS = {
  overdue: 'danger',
  current: 'brand',
  remaining: 'gray',
  paid: 'gray',
  all: 'gray',
} as const;

export type FilterType = keyof typeof FILTER_COLORS;
