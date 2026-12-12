import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { AuthResponse } from '@payflow/schemas';

import { apiClient, sessionExpired } from '../../api/client';
import { authInitialState } from '../../constants/auth';

// The logged-in user, persisted by redux-persist. The token is an httpOnly
// cookie the page never sees (spec 009). The requests themselves, with their
// loading and error states, are in the API client.
const setCredentials = (
  state: typeof authInitialState,
  { payload }: PayloadAction<AuthResponse>
) => {
  state.user = {
    _id: payload._id,
    username: payload.username,
    currency: payload.currency,
  };
  state.sessionExpired = false;
};

// GET and PATCH /api/auth/me. An answer that arrives after a logout must not
// log the user in again.
const updateUser = (
  state: typeof authInitialState,
  action: PayloadAction<AuthResponse>
) => {
  if (state.user?._id === action.payload._id) setCredentials(state, action);
};

const authSlice = createSlice({
  name: 'auth',
  initialState: authInitialState,
  reducers: {
    logout(state) {
      state.user = null;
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
        state.sessionExpired = true;
      })
      .addMatcher(apiClient.endpoints.login.matchFulfilled, setCredentials)
      .addMatcher(apiClient.endpoints.signup.matchFulfilled, setCredentials)
      .addMatcher(apiClient.endpoints.getMe.matchFulfilled, updateUser)
      .addMatcher(apiClient.endpoints.updateMe.matchFulfilled, updateUser);
  },
});

export const { logout, openDeleteModal, closeDeleteModal } = authSlice.actions;
export default authSlice.reducer;
