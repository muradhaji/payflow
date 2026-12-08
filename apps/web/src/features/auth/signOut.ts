import type { AppDispatch } from '../../app/store';
import { persistor } from '../../app/store';
import { apiClient } from '../../api/client';
import { logout } from './authSlice';

// Logs out: the API ends the login and clears the cookies, which page code
// can't (specs 009, 010); `everywhere` ends every login of the user. Then
// the user, the API client's cache and the persisted state are cleared. If
// the API can't be reached, the app still logs out.
export const signOut = async (dispatch: AppDispatch, everywhere = false) => {
  const endpoint = everywhere
    ? apiClient.endpoints.logoutAll
    : apiClient.endpoints.logout;
  await dispatch(endpoint.initiate()).catch(() => {});
  dispatch(logout());
  dispatch(apiClient.util.resetApiState());
  persistor.purge();
};
