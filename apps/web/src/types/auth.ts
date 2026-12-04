// API types (AuthResponse, LoginInput, …) come from @payflow/schemas.
// This file keeps the web app's own types.

export interface AuthSliceState {
  user: null | { _id: string; username: string };
  token: string | null;
  // Not persisted: set when the API ends the session, shown on the login page.
  sessionExpired: boolean;
  delete: {
    modalOpened: boolean;
  };
}
