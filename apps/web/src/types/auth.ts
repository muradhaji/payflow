// API types (AuthResponse, LoginInput, …) come from @payflow/schemas.
// This file keeps the web app's own types.

export interface AuthSliceState {
  user: null | { _id: string; username: string };
  token: string | null;
  delete: {
    modalOpened: boolean;
  };
}
