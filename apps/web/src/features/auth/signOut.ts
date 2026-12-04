import type { AppDispatch } from '../../app/store';
import { persistor } from '../../app/store';
import { apiClient } from '../../api/client';
import { logout } from './authSlice';

// Logs out: clears the user and token, the API client's cache, and the
// persisted state.
export const signOut = (dispatch: AppDispatch) => {
  dispatch(logout());
  dispatch(apiClient.util.resetApiState());
  persistor.purge();
};
