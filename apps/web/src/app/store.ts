import { configureStore } from '@reduxjs/toolkit';
import {
  persistStore,
  persistReducer,
  type PersistedState,
} from 'redux-persist';
import storage from 'redux-persist/lib/storage';

import authReducer from '../features/auth/authSlice';
import { apiClient } from '../api/client';

// Version 1 (spec 009): only the user is stored. Older stored state held the
// token, so it is discarded and those users log in once more.
const persistConfig = {
  key: 'auth',
  version: 1,
  storage,
  whitelist: ['user'],
  migrate: (state: PersistedState) =>
    Promise.resolve(state?._persist.version === 1 ? state : undefined),
};

const persistedAuthReducer = persistReducer(persistConfig, authReducer);

export const store = configureStore({
  reducer: {
    auth: persistedAuthReducer,
    [apiClient.reducerPath]: apiClient.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }).concat(apiClient.middleware),
});

// The old app also kept the login in localStorage as PAYFLOW_USER (spec 008).
localStorage.removeItem('PAYFLOW_USER');

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
