import { createAction } from '@reduxjs/toolkit';
import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
} from '@reduxjs/toolkit/query/react';
import {
  ERROR_MESSAGES,
  type AuthResponse,
  type DeleteAccountInput,
  type Installment,
  type LoginInput,
  type MessageResponse,
  type SetPaymentsPaidInput,
  type SignupInput,
} from '@payflow/schemas';

import { API_ENDPOINTS } from '../constants/common';
import type { InstallmentFormValues } from '../types/installment';

// The web app's API client (spec 008): one definition per endpoint, typed
// with @payflow/schemas, with a cache that mutations keep up to date.

const baseUrl = import.meta.env.VITE_API_BASE_URL;

if (!baseUrl) {
  throw new Error('VITE_API_BASE_URL is not set');
}

// Every failed request becomes { status, code }: the API's error code
// (e.g. PAYMENT_NOT_FOUND), or UNKNOWN when there is none (network error).
export interface ApiError {
  status: number | string;
  code: string;
}

const rawBaseQuery = fetchBaseQuery({
  baseUrl,
  prepareHeaders: (headers, { getState }) => {
    // Typed by shape: importing RootState here would be a circular import.
    const token = (getState() as { auth: { token: string | null } }).auth.token;
    if (token) headers.set('Authorization', `Bearer ${token}`);
    return headers;
  },
});

// The auth slice logs out on this action. It is defined here, not in the
// slice, because the slice already imports this client.
export const sessionExpired = createAction('auth/sessionExpired');

// The API's 401 answers for a missing, expired or invalid login token, or a
// deleted user. Other 401s (a wrong password on login or delete account) do
// not end the session.
const SESSION_CODES: string[] = [
  ERROR_MESSAGES.AUTH.TOKEN_INVALID,
  ERROR_MESSAGES.AUTH.TOKEN_NOT_PROVIDED,
  ERROR_MESSAGES.AUTH.USER_NOT_FOUND,
];

const baseQuery: BaseQueryFn<string | FetchArgs, unknown, ApiError> = async (
  args,
  api,
  extraOptions
) => {
  const result = await rawBaseQuery(args, api, extraOptions);
  if (!result.error) return { data: result.data, meta: result.meta };

  const data = result.error.data as { message?: unknown } | undefined;
  const code =
    typeof data?.message === 'string' ? data.message : ERROR_MESSAGES.UNKNOWN;
  if (result.error.status === 401 && SESSION_CODES.includes(code)) {
    api.dispatch(sessionExpired());
    api.dispatch(apiClient.util.resetApiState());
  }
  return { error: { status: result.error.status, code } };
};

// The body of an update: the form values plus the version the form loaded.
export interface UpdateInstallmentArgs {
  id: string;
  body: InstallmentFormValues;
  version: number;
}

export const apiClient = createApi({
  reducerPath: 'api',
  baseQuery,
  tagTypes: ['Installment'],
  endpoints: (build) => ({
    // Auth
    signup: build.mutation<AuthResponse, SignupInput>({
      query: (body) => ({
        url: API_ENDPOINTS.AUTH.SIGNUP,
        method: 'POST',
        body,
      }),
    }),
    login: build.mutation<AuthResponse, LoginInput>({
      query: (body) => ({
        url: API_ENDPOINTS.AUTH.LOGIN,
        method: 'POST',
        body,
      }),
    }),
    deleteAccount: build.mutation<MessageResponse, DeleteAccountInput>({
      query: (body) => ({
        url: API_ENDPOINTS.AUTH.DELETE_ME,
        method: 'DELETE',
        body,
      }),
    }),

    // Installments. The list and each installment are cached under the
    // Installment tag; mutations invalidate what they change.
    getInstallments: build.query<Installment[], void>({
      query: () => API_ENDPOINTS.INSTALLMENTS.ROOT,
      providesTags: (installments = []) => [
        { type: 'Installment', id: 'LIST' },
        ...installments.map(({ _id }) => ({
          type: 'Installment' as const,
          id: _id,
        })),
      ],
    }),
    getInstallment: build.query<Installment, string>({
      query: (id) => `${API_ENDPOINTS.INSTALLMENTS.ROOT}/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Installment', id }],
    }),
    createInstallment: build.mutation<Installment, InstallmentFormValues>({
      query: (body) => ({
        url: API_ENDPOINTS.INSTALLMENTS.ROOT,
        method: 'POST',
        body,
      }),
      invalidatesTags: [{ type: 'Installment', id: 'LIST' }],
    }),
    updateInstallment: build.mutation<Installment, UpdateInstallmentArgs>({
      query: ({ id, body, version }) => ({
        url: `${API_ENDPOINTS.INSTALLMENTS.ROOT}/${id}`,
        method: 'PUT',
        body: { ...body, version },
      }),
      // Only on success: a refetch after a failed save would reset the edit
      // form and lose what the user typed.
      invalidatesTags: (result, _error, { id }) =>
        result
          ? [
              { type: 'Installment', id },
              { type: 'Installment', id: 'LIST' },
            ]
          : [],
    }),
    deleteInstallment: build.mutation<MessageResponse, string>({
      query: (id) => ({
        url: `${API_ENDPOINTS.INSTALLMENTS.ROOT}/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: 'Installment', id },
        { type: 'Installment', id: 'LIST' },
      ],
    }),
    setPaymentsPaid: build.mutation<Installment[], SetPaymentsPaidInput>({
      query: (body) => ({
        url: API_ENDPOINTS.INSTALLMENTS.PAYMENTS,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (_result, _error, { payments }) => [
        { type: 'Installment', id: 'LIST' },
        ...payments.map(({ installmentId }) => ({
          type: 'Installment' as const,
          id: installmentId,
        })),
      ],
    }),
  }),
});

export const {
  useSignupMutation,
  useLoginMutation,
  useDeleteAccountMutation,
  useGetInstallmentsQuery,
  useGetInstallmentQuery,
  useCreateInstallmentMutation,
  useUpdateInstallmentMutation,
  useDeleteInstallmentMutation,
  useSetPaymentsPaidMutation,
} = apiClient;
