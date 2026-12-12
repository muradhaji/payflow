import type { Currency } from '@payflow/schemas';

// API types (AuthResponse, LoginInput, …) come from @payflow/schemas.
// This file keeps the web app's own types.

export interface AuthSliceState {
  // Stored by redux-persist. Users stored before spec 012 have no currency.
  user: null | { _id: string; username: string; currency?: Currency };
  // Not persisted: set when the API ends the session, shown on the login page.
  sessionExpired: boolean;
  delete: {
    modalOpened: boolean;
  };
}
