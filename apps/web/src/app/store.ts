import { configureStore } from '@reduxjs/toolkit';
import { persistStore, persistReducer } from 'redux-persist';
import storage from 'redux-persist/lib/storage';

import authReducer from '../features/auth/authSlice';
import installmentSlice from '../features/installments/installmentsSlice';
import { apiClient } from '../api/client';
import { setTokenGetter } from '../api';

const persistConfig = {
  key: 'auth',
  storage,
  whitelist: ['user', 'token'],
};

const persistedAuthReducer = persistReducer(persistConfig, authReducer);

export const store = configureStore({
  reducer: {
    auth: persistedAuthReducer,
    installment: installmentSlice,
    [apiClient.reducerPath]: apiClient.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }).concat(apiClient.middleware),
});

// The old app also kept the login in localStorage as PAYFLOW_USER; the token
// now lives only in the persisted auth state (spec 008).
localStorage.removeItem('PAYFLOW_USER');
setTokenGetter(() => store.getState().auth.token);

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
