import type { AuthSliceState } from '../types/auth';

export const authInitialState: AuthSliceState = {
  user: null,
  token: null,
  sessionExpired: false,
  delete: {
    modalOpened: false,
  },
};
