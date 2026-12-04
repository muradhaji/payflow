import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { AuthResponse } from '@payflow/schemas';

import { apiClient, sessionExpired } from '../../api/client';
import { authInitialState } from '../../constants/auth';

// The logged-in user and the token, persisted by redux-persist (spec 008:
// the only place the token is stored). The requests themselves, with their
// loading and error states, are in the API client.
const setCredentials = (
  state: typeof authInitialState,
  { payload }: PayloadAction<AuthResponse>
) => {
  state.user = { _id: payload._id, username: payload.username };
  state.token = payload.token;
  state.sessionExpired = false;
};

const authSlice = createSlice({
  name: 'auth',
  initialState: authInitialState,
  reducers: {
    logout(state) {
      state.user = null;
      state.token = null;
    },
    openDeleteModal(state) {
      state.delete.modalOpened = true;
    },
    closeDeleteModal(state) {
      state.delete.modalOpened = false;
    },
  },
  extraReducers: (builder) => {
    builder
      // A 401 for the token (spec 008): log out and tell the login page.
      .addCase(sessionExpired, (state) => {
        state.user = null;
        state.token = null;
        state.sessionExpired = true;
      })
      .addMatcher(apiClient.endpoints.login.matchFulfilled, setCredentials)
      .addMatcher(apiClient.endpoints.signup.matchFulfilled, setCredentials);
  },
});

export const { logout, openDeleteModal, closeDeleteModal } = authSlice.actions;
export default authSlice.reducer;
