import type { AppDispatch } from '../../app/store';
import { persistor } from '../../app/store';
import { apiClient } from '../../api/client';
import { logout } from './authSlice';

// Logs out: the API clears the login cookie (spec 009), then the user, the
// API client's cache and the persisted state are cleared. If the API can't be
// reached, the app still logs out; the cookie then ends with its 30 days.
export const signOut = async (dispatch: AppDispatch) => {
  await dispatch(apiClient.endpoints.logout.initiate()).catch(() => {});
  dispatch(logout());
  dispatch(apiClient.util.resetApiState());
  persistor.purge();
};
